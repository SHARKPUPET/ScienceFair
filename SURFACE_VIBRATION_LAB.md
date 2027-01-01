# Surface Vibration Lab

Can a low-cost accelerometer and a browser-based classifier tell materials apart from the vibrations they produce during contact?

## Run the current setup

1. Connect the Arduino Sensor Kit accelerometer to the Arduino Uno through I²C.
2. Use Arduino IDE with the Arduino Uno board selected. Open [accelerometer.ino](arduino/accelerometer/accelerometer.ino) and upload it. The sketch uses Wire directly and sends timestamped integer acceleration counts at 1,000,000 baud. Firmware metadata tells the dashboard how to convert counts to g. The default capture target is 2,000 readings per second.
3. Close Arduino Serial Monitor. Open [AccelerometerDashboard.html](AccelerometerDashboard.html) in desktop Chrome or Edge and select **Connect Arduino**.
4. Choose **Train a material**. Name it, record for 10 seconds, and select **Teach this recording**. Collect several separate recordings per material. Use **Review & learn → Manage training recordings** to remove a poor recording or correct its material.
5. After teaching at least two materials, choose **Guess a material**. Uncheck materials under **Include in guesses** to exclude them from predictions, then record a fresh specimen. Each set of included materials has a separate evaluation. After the prediction appears, enter the actual material and select **Save result + recording**.
6. Read the confusion matrix with actual materials down the rows and predictions across the columns. Each saved test is one count. Keep the training examples fixed while comparing test results, and download the results and recordings for backup.

Keep sensor mounting, scan speed, and contact force consistent. The Advanced tab shows sample rate, raw readings, feature values, and the classifier source. The model runs in the browser.

## Sampling requirement for the next setup

The v2.2.0 dashboard and new sketch target 2,000 fresh three-axis readings per second. Choose an integer rate from 100 to 2,000 Hz and click Apply rate while idle. The sensor confirms the selected rate and reports delivered rate, skipped acquisition slots, and I²C errors. The 2,000 Hz ceiling is the supported acquisition target for this implementation.

Upload arduino/accelerometer/accelerometer.ino to the Uno before connecting the updated dashboard at 1,000,000 baud. It detects the LIS3DHTR at address 0x18 or 0x19, uses 400 kHz I²C, and checks data-ready before reading all axes. No external sensor library is required.

High-speed acquisition uses the LIS3DHTR's 5.376 kHz low-power mode at 8-bit resolution and ±2 g, with approximately 0.016 g per count. The firmware reads the latest available sensor measurement at the requested interval. It deliberately skips intermediate sensor conversions. Sensor bandwidth and aliasing must be considered for frequency analysis, especially at reduced output rates. This is a readout schedule rather than a sensor ODR of exactly 2 kHz. Device timestamps describe acquisition timing. Confirm the physical delivered rate and quantization are suitable for the vibration being studied.

A 10-second 2,000 Hz trial targets 20,000 readings. The dashboard rejects trials below 95% of the selected count or below 9.5 seconds of device-timestamp span. Successful software tests cover a simulated 20,000-reading trial, scaling, timestamp wraparound, rate commands, and rate-specific training. Physical throughput has not been verified. Local Uno compilation was blocked by unavailable Arduino package downloads.

Fresh high-speed training is required at each selected rate. Earlier models remain downloadable. Saved evaluations retain their original configuration, and full raw X/Y/Z values continue to be exported in g.

## Platter and accelerometer test plan

The goal is to measure contact vibration for material recognition. First measure the vibration produced by the rig itself. Use the raw Z-axis signal for these checks. The current dashboard classifier uses features of acceleration magnitude, so Z-axis RMS and FFT are separate diagnostic measurements.

1. **Calibrate before mounting.** Hold the sensor still for several seconds with each axis pointing straight up and then straight down. Average the paired readings for each axis. Their midpoint estimates the zero offset and half their difference estimates the measured span per g. Check that the expected signals fit within the sensor range without clipping.
2. **Check the platter itself.** If the sensor rides on the platter, fasten it close to the center, with Z perpendicular to the platter. Rotational acceleration increases with distance from the axis and is mainly in the platter plane when the sensor is aligned. Capture repeated stopped and spinning trials with the same mount. Use a secured onboard battery-powered logger or wireless setup for continuous rotation. Keep cables off the spindle and account for the logger's effect on balance.
3. **Check the material test setup.** If the sensor is mounted on the arm while the sample rotates beneath it, collect a spinning baseline with the arm clear of the sample. Then record with the arm in contact. Repeat at the same platter RPM, contact radius, and contact force. Compare the measurements with the spinning baseline to see which frequencies are already present in the rig.
4. **Analyze each raw recording.** Subtract its mean Z acceleration before calculating RMS vibration and a windowed FFT. This removes a steady offset when orientation stays fixed. Changing tilt can project gravity onto Z, and wobble can still produce peaks near the rotation frequency (RPM divided by 60) and its harmonics. Use similar trial lengths, verify the sample timing, and compare the spectra before deciding whether to filter those peaks.
5. **Verify the capture.** At the 2 kHz target, a 10-second recording should have about 20,000 fresh samples. Verify the timestamps and sensor bandwidth. Frequencies above 1 kHz can alias into the measured band, so use appropriate filtering before sampling and keep the analysis within the usable sensor bandwidth.

## Project changes in order

1. The initial plan used synthetic skin. The project broadened to identifying materials through touch, with surface texture as the main focus. The [earlier Arduino project notes](https://github.com/SHARKPUPET/ScienceFair/pull/1) cover the FSR402 and stepper experiments.
2. The dashboard moved to the Arduino Sensor Kit accelerometer on I²C and one live vibration graph. The raw accelerometer axes remained available in recordings.
3. The browser gained a classifier with separate training and guessing workflows. It compares vibration features from a new recording with labeled examples.
4. A confusion matrix, live classifier activity, and a view of the JavaScript source were added.
5. Saved tests began keeping the prediction, actual material, and sensor readings together, with JSON and CSV exports.
6. Recordings changed from 60 seconds to 10 seconds.
7. The dashboard gained a clearer workflow, a recording progress bar, and an Advanced view. Advanced then moved into its own tab beside Dashboard.
8. Training management gained individual removal and the ability to change a recording's material label.

9. A separate filtered confusion matrix gained material checkboxes. Errors that predict a hidden material appear in a shared column so visible materials' accuracy still includes those errors.
10. Guess mode gained candidate controls that exclude unchecked materials from classification and keep test results grouped by the training examples used.

The included sketch is a compatible recreation from the I²C and serial setup described in this project. The dashboard was tested with simulated readings. Physical Arduino validation and moving the classifier onto a microcontroller are future work.

## Evaluate P120 vs. P1500 in Python

Export one recording CSV per trial from the dashboard, then put the files in a ZIP. Each CSV needs an `actual_material` value of `P120` or `P1500` and a `vibration_amplitude` column. Use separate trials recorded at the same sample rate so that the FFT bands represent the same frequencies.

```sh
python -m pip install numpy pandas scikit-learn
python fft_binary_rf.py vibration_experiment.zip
```

The [evaluation script](fft_binary_rf.py) splits whole recordings into training and test sets before creating 500-sample windows. It trains a fresh random forest with ten FFT band features per window and prints window and recording confusion matrices. It writes accuracy and macro F1 to `fft_binary_rf_results.csv`. Use `--output` to choose a different destination.


## Live surface identification

Export a random forest from labeled recordings collected at a single rate. For five-second windows, record and run the sensor at 100 Hz:

```sh
python3 fft_binary_rf.py vibration_experiment.zip --sample-rate 100 --export-model live_model.json
```

Load the JSON in **Live surface identification** and set the Arduino to the same rate as the recordings. The rolling window holds 500 samples. At 100 Hz, 90% overlap updates the guess every 50 samples (0.5 seconds). Lower the overlap to update less often. At 2,000 Hz the same 500 samples cover 0.25 seconds. A model trained at 100 Hz needs the sensor running at 100 Hz.

The live model predicts P120 or P1500 from FFT features and uses the training split from the Python evaluation. Use new trials to judge live accuracy. The JSON contains the fitted trees and sample rate. The dashboard loads it locally through the file picker.

### Live predictions for multiple materials · v2.4.0

Weighted k-NN starts from the dashboard training library. Teach at least two materials at the active sampling rate. Use Include in guesses to choose candidates. Live windows are shorter than the original 10-second training trials, so check performance on fresh scans.

For a multiclass FFT random forest, include at least two separate labeled recordings per material at one sampling rate. Add --all-materials to the Python export command above and choose FFT random forest in the dashboard. The model uses the labels in its JSON file.
