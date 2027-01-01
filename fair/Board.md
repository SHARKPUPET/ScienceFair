# Can a robot distinguish sandpaper grits by vibration?

Board draft • Replace bracketed text with verified observations before printing.

## Left panel • Why touch matters

A robotic gripper can use vibrations from sliding contact to gather information about a surface. This experiment asks how accurately a low-cost accelerometer can distinguish six sandpaper grades under controlled contact conditions. The planned set includes P80, P120, P220, P800, P1000 and P1500.

**Hypothesis** • Surfaces with more distinct vibration patterns will be easier to distinguish. P800 and P1000 are expected to be confused more often than P80 and P1500. Compare swaps in both directions out of the same number of trials per pair. Grit labels alone do not measure texture distance.

**Variables** • The surface is changed. The probe, load, speed, track radius, recording duration, sensor orientation and sampling settings stay fixed. The outcome is the proportion of correctly classified held-out recordings.

## Center panel • From contact to prediction

[Add a photo with arrows to the probe, accelerometer, platter and load. Include a scale.]

A stationary probe measures vertical acceleration as a surface passes underneath. The dashboard removes the slowly changing baseline and takes the absolute difference. An optional filter suppresses isolated spikes. The original readings are retained.

Weighted k-NN compares eight features of the vibration amplitude, including mean, spread, percentiles, RMS and burst rate. Up to three nearest training examples vote, with closer examples receiving more weight.

The browser-trained random forest uses 200 trees and ten frequency bands per 500-sample window. Training windows overlap by 90%. For a scored test the forest uses complete nonoverlapping windows. The material with the most votes wins. Each 10-second test counts once per model.

[Insert two example signals over the same time and amplitude scales. Show measured sampling rate and how training and testing pieces were separated.]

## Right panel • Results and limitations

Of [N] paired held-out trials, weighted k-NN classified [K] correctly ([percent]) and the forest classified [F] correctly ([percent]). [Pair] was confused most often, with [count] errors in [directions]. [Report tied forest votes and any excluded trials with reasons.]

[Insert the report's two count matrices. Rows are actual labels. Columns are predictions. Diagonal entries are correct.]

With the filter off and on, k-NN correctly identified [counts] of [same number] trials. [State whether it helped, hurt or made no measurable difference.]

**Conclusion** • Under [conditions], [summarize the supported finding]. The result applies to the surfaces and setup tested. Speed, contact force, wear, motor vibration and repeated use of a single piece may affect performance. Detecting previously unseen materials remains an open question.

## Demo and judge rehearsal

1. Show the stationary sensor and explain the safety precautions. Load saved models at the experiment rate. Show the flat-signal behavior.
2. Let a judge select a known sample. Mount it with the motor stopped. Start the rig, wait for steady speed and show the live prediction. Explain that a close match is uncertain. Show a separate 10-second Guess without teaching it.
3. If USB or the rig fails, use the saved PDF and labeled traces to walk through a real test. Describe it as a recorded example. Never present a simulation as experimental evidence.

**Why two algorithms?** One compares overall vibration statistics. The other uses the distribution of vibration across frequencies. Testing both on the same recordings makes the comparison fairer.

**Why is 20,000 readings one trial?** Adjacent readings come from the same contact. Counting each as a separate test would overstate the evidence.

**What does vote share mean?** It measures agreement within the classifier. Accuracy comes from checking guesses against known labels on independent trials.

**What is chance performance?** Uniform random guessing among six equally available labels gives about 16.7%. Use 1 divided by the actual number of candidate materials. Also report the most common class baseline when counts differ.

**What would improve the next experiment?** Use more independently sourced pieces and test whether a model trained at one speed still works at another.
