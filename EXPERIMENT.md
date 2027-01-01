# Comparing touch classifiers in Surface Vibration Lab

Use desktop Chrome or Edge in the same browser profile. Export the training backup and results with recordings before changing the experiment. Save the forest separately.

1. Keep the probe, mounting, force, speed, contact path and sample rate fixed. Record an idle baseline. Log the requested rate and measured rate. At 2,000 Hz each 500-reading window covers 0.25 seconds. At 100 Hz it covers 5 seconds.
2. Use separate physical pieces for training and testing where possible. Label each piece in a trial log. Randomize trial order and collect multiple independent runs per material. Include similar textures. If only one piece is available, report that limitation.
3. Teach several fresh 10-second trials per material. In Live method select FFT random forest and train once from the same recordings. Check candidate labels and rate. Previous training backups may lack the raw data needed for a forest. Start a new experiment with fresh recordings after backing up older work. Keep both models fixed. A matching label set does not guarantee identical training data.
4. Use Guess for each held-out trial. Leave Also teach off. Confirm the actual material from the trial log. Never use the guess to decide the label. Predefine when to repeat a trial for equipment trouble. Log flat signals, timing gaps and possible spikes. A real impact can also look like a spike. Save all trials and document exclusions.
5. In Confusion matrix compare the two paired views. Rows are actual materials and columns are predictions. Accuracy is diagonal counts divided by the number of scored trials. Compare the same trials, dates, rates and model versions. All saved tests can mix runs. Export the result CSV and use trial IDs to isolate the experiment.
6. Compare k-NN filter off and on using the same trials. Both require training examples with both feature sets. A forest keeps the setting used at training. The raw recording stays unchanged.

Weighted k-NN uses up to three nearest examples and eight whole-recording features for scored tests. The forest takes one vote per full nonoverlapping 500-sample window. It drops a partial tail and breaks tied votes by class order. Report ties. One recording contributes one matrix entry. The overlapping live display is for demonstrations only.

Report counts and accuracy per material alongside overall accuracy. Synthetic checks verify software behavior only. Validate timing, mounting, noise sensitivity and accuracy with the physical Arduino setup before making performance claims.

Run `node tests/dashboard.cjs` from the repository root to repeat the synthetic checks.

## Interpreting live guesses in v2.9.0

Live mode averages normalized votes from up to three recent windows by default. Turn stabilization off for faster response. A gap below 15 percentage points between the top two vote shares triggers a close-match warning. This is a display rule, not a calibrated probability. A flat 500-reading Z window clears the live guess. A moving sensor can still pick a known material when touching an unfamiliar surface.

For weighted k-NN, the minimum distance scaling factor is one accelerometer step (0.016 g) for amplitude features and 0.1 bursts per second for the burst rate. This limits the influence of nearly constant features. Older scores remain available under All saved tests. Collect fresh trials to evaluate this change. The synthetic phase-shift checks use two generated signals and do not estimate real material accuracy.
