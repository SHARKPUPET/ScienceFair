#include <Arduino_SensorKit.h>

constexpr unsigned long SAMPLE_INTERVAL_US = 10000;
unsigned long lastSampleUs;

void setup() {
  Serial.begin(115200);
  Accelerometer.begin();
  lastSampleUs = micros();
}

void loop() {
  const unsigned long now = micros();
  if (now - lastSampleUs < SAMPLE_INTERVAL_US) {
    return;
  }
  lastSampleUs = now;

  // The dashboard expects a timestamp in microseconds followed by X, Y, Z.
  Serial.print(now);
  Serial.print(',');
  Serial.print(Accelerometer.readX(), 6);
  Serial.print(',');
  Serial.print(Accelerometer.readY(), 6);
  Serial.print(',');
  Serial.println(Accelerometer.readZ(), 6);
}
