# Surface Vibration Lab

Can a low-cost accelerometer and a browser-based classifier tell materials apart from the vibrations they produce during contact?

## Run the current setup

1. Connect the Arduino Sensor Kit accelerometer to the Arduino Uno through I²C.
2. Install the Arduino_SensorKit library with its dependencies in Arduino IDE. Open [accelerometer.ino](arduino/accelerometer/accelerometer.ino) and upload it. The sketch sends a microsecond timestamp and three acceleration readings at 115200 baud, targeting one reading every 10 ms.
3. Close Arduino Serial Monitor. Open [AccelerometerDashboard.html](AccelerometerDashboard.html) in desktop Chrome or Edge and select **Connect Arduino**.
4. Choose **Train a material**. Name it, record for 10 seconds, and select **Teach this recording**. Collect several separate recordings per material. Use **Review & learn → Manage training recordings** to remove a poor recording or correct its material.
5. After teaching at least two materials, choose **Guess a material**. Uncheck materials under **Include in guesses** to exclude them from predictions, then record a fresh specimen. Each set of included materials has a separate evaluation. After the prediction appears, enter the actual material and select **Save result + recording**.
6. Read the confusion matrix with actual materials down the rows and predictions across the columns. Each saved test is one count. Keep the training examples fixed while comparing test results, and download the results and recordings for backup.

Keep sensor mounting, scan speed, and contact force consistent. The Advanced tab shows sample rate, raw readings, feature values, and the classifier source. The model runs in the browser.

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
