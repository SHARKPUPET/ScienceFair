# Surface Vibration Lab • Demo card

## Day 13 rehearsal

- [ ] Download the dashboard and report. Open both in desktop Chrome with Wi-Fi off. Keep the same browser profile and file locations. Close Serial Monitor and extra dashboard tabs.
- [ ] Pack the Arduino, working USB data cable and spare, Mac charger, rig, approved power supply, six labeled samples, fasteners, tools and a printed trial log. Check fair rules for powered moving equipment.
- [ ] Save two copies of the verified k-NN backup, matching forest JSON, original CSVs, results archive and report PDF. Keep them private. Print both matrices, example traces and a photo of the setup.
- [ ] Check the probe attachment and wire clearance with power off. Confirm the stationary probe does not wind cables around the spindle. Stop the motor before every change. Keep hands clear of moving parts.
- [ ] Connect the Arduino, apply the experiment rate, then check actual rate with the live settings. Load the correct models. Confirm all six labels and the same training rate. Turn off automatic teaching.
- [ ] Rehearse three times with different samples. Time the talk. Keep demo trials separate from the scientific test set. Record a short backup video of a real run if allowed.

## 60-second walkthrough

**0–15 seconds** • “Can a robot tell sandpaper grades apart through touch? Our sensor measures up-and-down vibrations while the surface moves beneath the probe. We chose six grades from P80 to P1500.”

**15–30 seconds** • “One model compares summary measurements with nearby training examples. The other compares vibration frequencies using a forest of decision trees. We can give both the same recording and check their guesses against the label.”

**30–45 seconds** • Ask a judge to choose a known sample. Mount it safely with the motor stopped. Let the rig reach steady speed. Point out the changing signal and read the live guess. Pause the talk as needed for safe setup.

**45–60 seconds** • Reveal the sample label. If available, point to the verified test count and one confusion-matrix cell. Explain that repeated live guesses overlap. Each scored ten-second recording counts once. State the strongest limitation supported by the experiment.

## If something goes wrong

| Observation | Response |
|---|---|
| Judge chooses an unfamiliar surface | Explain that both models choose among known grits and cannot certify a new material. |
| Models disagree or the guess is wrong | Show the real label. Explain the difference between signal statistics and frequency bands. Leave training unchanged. A single demonstration does not establish accuracy. |
| Close match | Read both labels and explain that vote share measures agreement. Avoid presenting it as a chance of being correct. |
| Flat signal, loose mount, unusual noise or unstable speed | Stop safely. Inspect the setup with power off. Skip the live demo if it cannot be made safe. |
| USB or browser fails | Switch to the printed photo, traces and matrices from verified trials. Identify them as previous recordings. Never substitute synthetic scores. |

## Day 14 final check

- [ ] Every board number matches the final report and trial log. Counts, units, exclusions, specimen reuse, tie handling and limitations are visible.
- [ ] The board uses the measured rate. Software settings and synthetic checks are clearly separated from physical evidence.
- [ ] No placeholders, unverified results or personal paths are on display. Charts are legible from a few feet away.
- [ ] Offline demo, printed fallback, backups, cable clearance and safe shutdown have been checked. No last-minute changes to the trained models.
