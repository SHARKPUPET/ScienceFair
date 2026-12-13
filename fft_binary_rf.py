"""Compare labeled recordings using FFT features and a random forest."""
import argparse
import json
from math import ceil
from pathlib import Path, PurePosixPath
import zipfile

import numpy as np
import pandas as pd
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import accuracy_score, confusion_matrix, f1_score
from sklearn.model_selection import train_test_split

CLASSES = ["P120", "P1500"]
WINDOW = 500
HANN = np.hanning(WINDOW)


def load_recordings(archive, all_materials=False):
    data, labels, seen_trials = {}, {}, set()
    with zipfile.ZipFile(archive) as recordings:
        for name in sorted(recordings.namelist()):
            path = PurePosixPath(name)
            if "__MACOSX" in path.parts or not path.name.startswith("recording-") or path.suffix != ".csv":
                continue
            with recordings.open(name) as source:
                frame = pd.read_csv(source)
            if frame.empty:
                continue
            materials = frame["actual_material"].fillna("").astype(str).str.strip().unique()
            if len(materials) != 1:
                raise ValueError(f"{name}: expected one actual material per recording")
            label = materials[0]
            if not label or (not all_materials and label not in CLASSES):
                continue
            signal = frame["vibration_amplitude"].to_numpy(dtype=float)
            if len(signal) < WINDOW or not np.isfinite(signal).all():
                raise ValueError(f"{name}: expected at least {WINDOW} finite readings")
            trial = path.name
            if "trial_id" in frame:
                ids = frame["trial_id"].dropna().unique()
                if len(ids) > 1:
                    raise ValueError(f"{name}: expected one trial ID per file")
                if len(ids) == 1:
                    trial = str(ids[0])
            if trial in seen_trials:
                raise ValueError(f"{name}: duplicate trial {trial}; remove the duplicate before splitting")
            seen_trials.add(trial)
            data[name] = signal
            labels[name] = label
    return data, labels


def extract(files, stride, data, labels):
    features, targets, groups = [], [], []
    for name in files:
        signal = data[name]
        for start in range(0, len(signal) - WINDOW + 1, stride):
            window = signal[start:start + WINDOW]
            spectrum = np.abs(np.fft.rfft((window - window.mean()) * HANN))[1:] / (WINDOW / 2)
            bands = np.sqrt(np.sum(spectrum.reshape(10, 25) ** 2, axis=1))
            features.append(np.log1p(bands * 1000))
            targets.append(labels[name])
            groups.append(name)
    return np.array(features), np.array(targets), np.array(groups)


def export_live_model(model, sample_rate, destination):
    trees = []
    for estimator in model.estimators_:
        tree = estimator.tree_
        nodes = []
        for i, feature in enumerate(tree.feature):
            if feature < 0:
                votes = tree.value[i, 0]
                nodes.append([-1, *(votes / votes.sum()).tolist()])
            else:
                nodes.append([int(feature), float(tree.threshold[i]),
                              int(tree.children_left[i]), int(tree.children_right[i])])
        trees.append(nodes)
    destination.write_text(json.dumps({
        "format": "svl-fft-rf-v2",
        "sample_rate": sample_rate,
        "classes": model.classes_.tolist(),
        "trees": trees,
    }, separators=(",", ":"), allow_nan=False), encoding="utf-8")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("archive", nargs="?", type=Path,
                        default=Path(__file__).with_name("vibration_experiment.zip"))
    parser.add_argument("--output", type=Path,
                        default=Path(__file__).with_name("fft_binary_rf_results.csv"))
    parser.add_argument("--export-model", type=Path, help="Write a model JSON for live dashboard predictions")
    parser.add_argument("--sample-rate", type=int, help="Sampling rate used to record the CSVs")
    parser.add_argument("--all-materials", action="store_true", help="Use every nonempty CSV material label")
    args = parser.parse_args()
    if args.export_model and not (args.sample_rate and 100 <= args.sample_rate <= 2000):
        parser.error("--export-model requires --sample-rate between 100 and 2000 matching the recordings")
    try:
        data, labels = load_recordings(args.archive, args.all_materials)
        classes = sorted(set(labels.values())) if args.all_materials else CLASSES
        if len(classes) < 2:
            raise ValueError("Include at least two materials.")
        files = list(data)
        counts = {label: list(labels.values()).count(label) for label in classes}
        print("Recordings:", counts)
        if min(counts.values()) < 2:
            raise ValueError("Need at least two labeled recordings per material: one for training and one for testing.")
        train, test = [], []
        for label in classes:
            members = [name for name in files if labels[name] == label]
            held_out = min(len(members) - 1, ceil(len(members) * 0.2))
            class_train, class_test = train_test_split(members, test_size=held_out, random_state=42)
            train.extend(class_train)
            test.extend(class_test)
        print(f"Split: {len(train)} training, {len(test)} test recordings")
    except (OSError, zipfile.BadZipFile, KeyError, ValueError) as error:
        parser.error(str(error))

    x_train, y_train, _ = extract(train, 50, data, labels)
    model = RandomForestClassifier(n_estimators=200, random_state=42,
                                   class_weight="balanced", n_jobs=2)
    model.fit(x_train, y_train)

    results = []
    for overlap, stride in ((0, 500), (90, 50)):
        x, actual, groups = extract(test, stride, data, labels)
        predicted = model.predict(x)
        predictions = pd.DataFrame({"file": groups, "actual": actual, "pred": predicted})
        per_file = predictions.groupby("file").agg(
            actual=("actual", "first"), pred=("pred", lambda series: series.value_counts().index[0])
        )
        results.append({
            "overlap": 90, "model": "RF", "train_windows": len(y_train),
            "test_overlap": overlap, "test_windows": len(actual),
            "window_accuracy": accuracy_score(actual, predicted),
            "window_f1": f1_score(actual, predicted, labels=classes, average="macro"),
            "file_accuracy": accuracy_score(per_file.actual, per_file.pred),
            "file_f1": f1_score(per_file.actual, per_file.pred, labels=classes, average="macro"),
        })
        print(f"Test overlap {overlap}%")
        print("Window confusion matrix", classes)
        print(confusion_matrix(actual, predicted, labels=classes))
        print("Recording confusion matrix", classes)
        print(confusion_matrix(per_file.actual, per_file.pred, labels=classes))
        print(per_file.to_string())

    summary = pd.DataFrame(results)
    print(summary.to_string(index=False))
    summary.to_csv(args.output, index=False)
    if args.export_model:
        export_live_model(model, args.sample_rate, args.export_model)
        print(f"Dashboard model saved to {args.export_model} ({args.sample_rate} Hz).")


if __name__ == "__main__":
    main()
