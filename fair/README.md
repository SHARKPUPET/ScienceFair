# Surface Vibration Lab • Two-week field guide

## Start here

Download [the dashboard](../AccelerometerDashboard.html), [the report](Report.html) and the [six-grit trial sheet](trials-6.csv). Use GitHub’s Download raw file button. Open both HTML files in desktop Chrome. Keep the same browser profile and file location. Local copies have separate storage from the published site. Export existing work before switching. Use a fresh Chrome profile for the new experiment. Never commit private recordings to a public repository.

**Default plan** • Six surfaces, 90 training and 60 independent test trials. The sheet has 15 training blocks, then 10 test blocks. Each block includes every surface once in a shuffled order. The shuffle uses Fisher–Yates with a 32-bit linear congruential generator seeded at 42, multiplier 1664525 and increment 1013904223. Reshuffle when consecutive blocks meet on the same material.

The sheet uses A = P80, B = P120, C = P220, D = P800, E = P1000 and F = P1500. Check every backing for the grading standard before starting. If markings differ, correct the labels consistently and interpret the pairs manually. Record brand, abrasive type, backing and wear. These can also affect the signal. Use exact material names throughout. A grit number is a grade, not a direct physical roughness measurement. Keep the same label for different pieces of the same material. Give each piece its own specimen ID.

## Days 1–2 • Pilot before collecting data

- Secure the accelerometer on the stationary probe with Z perpendicular to the test surface. Secure cables away from rotating parts. Check fasteners, balance and clearance. Stop power before changing samples. Use adult supervision for the moving rig.
- Fix probe angle, track radius, speed, mounting and applied force. Record measured RPM or a reproducible speed setting, and the load or counterweight position. Keep the backing and attachment method constant. Use different tracks to limit wear.
- Record stopped and spinning baselines. Avoid recording the motor startup. Check motion is visible without clipping or sensor skips. Use the same settle time for every trial.
- Close Serial Monitor, connect the Arduino and try 2,000 Hz. For a 10-second trial expect about 20,000 readings. Check measured Hz, gaps and firmware errors. If the rate is unstable, lower it and repeat the pilot. Freeze one sustainable rate for the full run.
- In a separate pilot profile teach two materials, train a forest, then guess on two fresh trials. Verify both predictions, the scored matrix, CSV downloads and saved models. Reload and check the backups. Use a separate clean profile for the main experiment.
- Predefine invalid runs before testing, e.g. lost contact, a flat sensor, a gap flagged by the dashboard or measured rate more than 5% off target. Log every attempt, flag invalid entries NO, record the reason, and append a replacement under the same conditions. Never discard a trial because the prediction was wrong.

## Days 3–6 • Collect and protect the evidence

1. Open the sheet in Excel. Keep trial IDs as text. Fill material, specimen, location and control settings for each row. Keep one copy as a spreadsheet and save a comma-separated UTF-8 copy for the report.
2. Follow training order. Reposition the probe before each trial. Record 10 seconds and teach once. Copy the trial ID shown at completion into the sheet. Record sampling rate and quality. Keep the tab open.
3. At every YES in **export_after**, finish teaching or scoring first. Click **Export recordings CSV**, rename the file with the batch ID and check trial IDs and row counts. Back up the file on a second device or folder. Only then click **Reset recorded samples**. This clears the session buffer. Leave training and test history intact. Export earlier if the capacity warning appears. Four full-rate trials use about 80,000 of 100,000 slots.
4. Training backups keep k-NN features. Raw training vibrations for forest fitting are held in memory. Keep the page open through forest training. Confirm all labels and rates. Choose FFT random forest and train once. Verify the number of included recordings matches the plan. Save the forest JSON and the k-NN model backup separately. Allow time for fitting. A fresh local file or profile will need both models loaded.
5. Switch to Guess. Keep **Also teach** unchecked for the entire test. Freeze labels, filters, models, sample rate and controls. Reserve different physical pieces for testing where possible. Use a helper to hide the material identity from the operator until guesses are locked. Confirm the true label even when both predictions are wrong. Mark valid test rows YES under **include**. Check for both guesses. Never train on the held-out trials.
6. After each test batch also save **Export test results CSV**. This file is cumulative. The session recording CSV alone does not preserve the paired predictions. Save **Download results + recordings (JSON)** as a full archive. Browser storage can fail. Verify backups before closing.
7. If the page closes before fitting, older feature-only examples cannot recreate the forest. Preserve the originals. Do not mix a partially rebuilt forest with previous trials. Record any model change as a separate experiment.

## Days 7–13 • Report and rehearse

Expected totals at 2,000 Hz • 38 batches, 3 million readings, 25 minutes of contact. Budget extra time for repositioning and backups. After six held-out trials, verify that both models have six scores before continuing. The 60 test trials should include ten per grit.

Day 7 • Open Report.html and select the latest test results CSV and completed trial CSV. Check expected trial counts. Print to PDF. One export per fixed run avoids mixing model versions. The tool cannot independently verify sample independence or the origin of a loaded forest.

Days 8–9 • Review the most confused pairs. Compare k-NN filter off and on for the same trials. If time permits, run a separate speed experiment while holding other variables fixed. Keep it separate from the primary results.

Days 10–12 • Complete the [board draft](Board.md). Use both matrices with the same material order where possible. For a waveform plot, graph elapsed seconds against vibration amplitude for the same time interval from one preselected trial of each material. Show original data. Include sample rate, specimen IDs and units. Label any exploratory results separately.

Day 13 • Rehearse three times with someone choosing the sample. Verify offline access and save a PDF and printed backup. Day 14 is reserved for setup and contingencies.

## Progress

- [x] Randomized sheets, export capacity check, report calculator and presentation draft
- [x] Synthetic per-recording CSV volume and report arithmetic checks
- [ ] Real Mac pilot with USB, browser storage, downloaded files and full forest training
- [ ] Actual material key, independent trials, paired scores and final charts
- [ ] Board conclusions, rehearsal and backup verification
