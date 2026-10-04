# Arduino project handoff

Source: Arduino project, chat “Add Arduino bump sensor display”, 72 retrieved turns. Original files live on the user's Mac at /Users/justinyin/Documents/New project. Chat history is preserved in ARDUINO_CHAT_HISTORY.md. Files, CSV recordings, and browser-local training data have not been copied. Historical compilation/test results below were reported in the original chat, not rerun here.

## Goal and current direction

Science fair project: investigate whether machines can recognize surfaces through touch using low-cost sensor data and machine learning. Four prototype categories: electrical tape, paper towel, aluminum foil, and bottle with a label. Longer-term goal: richer touch sensing for recognizing roughness, softness, friction and slip, helping robots handle objects. Four materials and the FSR402 are a first prototype, not the final scope.

The latest user direction is raw FSR402 material recognition on a PC, with no grams, OLED, or buzzer. The user also wants a 5V stepper motor to move the sensor up and down, pressing and releasing materials. Full automated lifting has not been implemented.

## Current FSR material system

- Folder: FSR402_MaterialAI.
- Sketch: FSR402_MaterialAI.ino.
- Browser page: FSRMaterialAI.html, used in Chrome or Edge through Web Serial.
- Wiring: 5V -> FSR -> junction -> 10k resistor -> GND; junction -> A1. The user confirmed a splice at the FSR/resistor junction. A1 is an analog pin, not digital pin 1.
- Sketch sends FSR_RAW,milliseconds,raw at 115200 baud every 20 ms (approximately 50 samples/sec). Raw ADC range is 0–1023.
- Workflow: connect Arduino, record a surface, select its actual material, Teach this recording, Save model backup.
- Features include average reading, baseline, variation and bump spacing/timing. Prior accelerometer implementation used three nearest examples with distance-weighted votes.
- FSR system needs fresh recordings; accelerometer examples do not transfer.
- Learned examples are browser-local. Save model backup exports JSON; moving the project folder alone does not preserve learning.
- Original chat reported successful Uno compilation and basic model tests for the FSR version. No reliable FSR classification accuracy was established.

## Motor test and planned mechanism

- Folder/sketch: FSR402_MotorTest/FSR402_MotorTest.ino.
- User confirmed a 5V stepper and ULN2003 driver. 28BYJ-48 was assumed in earlier guidance; exact model was not independently verified.
- IN1 -> D8, IN2 -> D9, IN3 -> D10, IN4 -> D11.
- Separate regulated 5V supply rated at least 1A -> driver + and −. Supply negative, driver − and Arduino GND share ground. Arduino stays powered by computer USB. Previous guidance explicitly kept external +5V off the Arduino 5V pin.
- FSR stays on A1. Motor has an eight-phase half-step sequence, 3 ms step interval, and moves 64 steps for each f (forward) or b (backward) command; s stops and releases. Continues FSR_RAW output every 20 ms at 115200.
- Test releases coils after motion, so it must be unloaded and detached from the lifting mechanism. It is not suitable for supporting a suspended load.
- Original Uno compilation passed: 2768 bytes flash, 238 bytes RAM.
- Browser page can display the test sketch's readings but has no motor controls yet.
- Actual vertical operation needs a lead screw, guided slider, mount, preferably a cushioning spring, travel limits and pressure cutoff. Motion distance is not calibrated. New training recordings are needed for pressing/releasing rather than sliding.

## Earlier accelerometer project

- Folder: SurfaceBumpDetector; files included SurfaceBumpDetector.ino, BumpGraph.html, surface-ai.js, README.md, CONFIRMED_RECORDINGS.md, test_recorder.cjs.
- Arduino Sensor Kit: potentiometer A0, buzzer D5, accelerometer, 128x64 OLED at 0x3C. Library lacks Potentiometer/Buzzer objects, so corrected code uses analogRead, tone and noTone.
- Bump strength: absolute difference between acceleration magnitude and an exponential baseline (0.92 old + 0.08 new). Values in g refer to acceleration, not grams of weight.
- Typical graphical sketch: sample interval 40 ms, serial 9600 baud, potentiometer threshold 0.03–0.60 g, graph max 0.80 g, buzzer 80 ms, cooldown 250 ms. OLED framebuffer uses 1024 bytes RAM.
- Browser records/imports CSV, auto-pauses at 1000 samples, exports, guesses, and accepts confirmed labels for teaching. Guessing must ignore CSV material labels.
- User specifically requested comparison of average, baseline where readings cluster, spread in bump sizes, and timing/burst structure.
- Six confirmed recordings: one electrical tape, two paper towel, two foil, one bottle. Initial four runs on September 13: 19-50-01-597 tape; 19-53-55-363 paper towel; 19-58-57-643 foil; 20-02-07-094 bottle. Added 20-20-56-150 foil (incorrectly guessed paper towel) and 20-30-09-070 paper towel. Filename prefix: surface-bumps-2026-09-13T; suffix Z.csv.
- Initial average/max acceleration bump strengths: tape 0.060/1.412 g; paper towel 0.221/1.297 g; foil 0.311/1.651 g; bottle 0.101/0.558 g. These were particular trials, not general material properties. Some exports lacked X/Y/Z values.
- Software checks passed, but held-out evaluation got 1 of 4 eligible recordings correct, frequently confusing foil and paper towel. This result applies to the earlier accelerometer model, not the new FSR system.

## Superseded FSR grams work

- FSR402_OLED_Test: basic raw pressure-response display using Arduino_SensorKit; A1 and 10k divider.
- FSR402_Grams: FSR402_Grams.ino and FSRGrams.html, 9600 baud. Estimated grams using unloaded zero and known weights, up to eight increasing calibration points, piecewise interpolation, EEPROM persistence and reset. Above-range display follows the heaviest calibration weight. FSR is not a precision scale.
- Larger divider resistance increases response for light force but saturates sooner; smaller resistance provides more headroom. Recalibration needed after resistor changes.
- User explicitly moved away from grams toward raw readings for material AI.

## Experiment and practical constraints

Keep mounting, pressure, speed and motion consistent. Train with labeled examples, test on independent recordings never used for training, report accuracy honestly. Curved bottle versus flat samples can confound material with shape. Future sensors could add vibration, temperature, friction and slip, plus unknown-material detection.

USB port can be held by browser Web Serial, Serial Monitor or Serial Plotter. Disconnect the page and close serial tools before uploading, then reconnect afterward. Prior Mac port was /dev/cu.usbmodem12201; it can change.

The latest request was to bring Arduino project information into this cloud chat to continue on another PC. Project folders and exported model backup still need to be uploaded or fetched from a repository to work on exact current sources. Physical Arduino uploads and USB recording need the locally connected computer.
