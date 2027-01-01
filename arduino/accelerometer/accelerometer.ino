// Arduino Uno + Arduino Sensor Kit LIS3DHTR.
// 100–2000 fresh readings/second, Z vibration analysis in the dashboard.
// High-speed acquisition uses 8-bit low-power mode, +/-2 g, 0.016 g/LSB.
// Install no external sensor library: this sketch uses Wire directly.
#include <Wire.h>
#include <stdlib.h>
#include <stdio.h>
#include <string.h>

constexpr unsigned long SERIAL_BAUD = 1000000;
constexpr unsigned int MIN_RATE = 100;
constexpr unsigned int MAX_RATE = 2000;
uint8_t sensorAddress = 0;
unsigned int sampleRate = MAX_RATE;
unsigned long intervalUs = 500;
unsigned long nextSampleUs = 0;
unsigned long lastReportMs = 0;
unsigned long emitted = 0;
unsigned long missedSlots = 0;
unsigned long readErrors = 0;
char command[24];
uint8_t commandLength = 0;
bool commandOverflow = false;

bool readRegisters(uint8_t reg, uint8_t* data, uint8_t count) {
  Wire.beginTransmission(sensorAddress);
  Wire.write(reg);
  if (Wire.endTransmission(false) != 0) return false;
  if (Wire.requestFrom(sensorAddress, count) != count) {
    while (Wire.available()) Wire.read();
    return false;
  }
  for (uint8_t i = 0; i < count; i++) data[i] = Wire.read();
  return true;
}

bool writeRegister(uint8_t reg, uint8_t value) {
  Wire.beginTransmission(sensorAddress);
  Wire.write(reg);
  Wire.write(value);
  return Wire.endTransmission() == 0;
}

void reportConfiguration() {
  Serial.print(F("#SVL,3,"));
  Serial.print(sampleRate);
  Serial.println(F(",2000,0.016,5376,8"));
}

void handleCommand() {
  command[commandLength] = '\0';
  if (commandOverflow) {
    Serial.println(F("#ERROR,Command too long"));
  } else if (strncmp(command, "RATE,", 5) == 0) {
    char* end;
    const long requested = strtol(command + 5, &end, 10);
    if (*end != '\0' || requested < MIN_RATE || requested > MAX_RATE) {
      Serial.println(F("#ERROR,Rate must be 100 to 2000"));
    } else {
      sampleRate = requested;
      intervalUs = (1000000UL + sampleRate / 2) / sampleRate;
      reportConfiguration();
      nextSampleUs = micros() + intervalUs;
      emitted = missedSlots = readErrors = 0;
      lastReportMs = millis();
    }
  } else if (strcmp(command, "INFO") == 0) {
    reportConfiguration();
  }
  commandLength = 0;
  commandOverflow = false;
}

void setup() {
  Serial.begin(SERIAL_BAUD);
  Wire.begin();
  Wire.setClock(400000);
#if defined(WIRE_HAS_TIMEOUT)
  Wire.setWireTimeout(1000, true);
#endif
  for (uint8_t address = 0x18; address <= 0x19; address++) {
    sensorAddress = address;
    uint8_t identity;
    if (readRegisters(0x0F, &identity, 1) && identity == 0x33) break;
    sensorAddress = 0;
  }
  if (!sensorAddress) {
    while (true) {
      Serial.println(F("#ERROR,LIS3DHTR not found on I2C"));
      delay(1000);
    }
  }
  // Disable first, bypass FIFO, disable high-resolution and latch all axes
  // together with BDU, then select 5.376 kHz low-power mode on X/Y/Z.
  if (!writeRegister(0x20, 0x00) || !writeRegister(0x24, 0x00) ||
      !writeRegister(0x2E, 0x00) || !writeRegister(0x23, 0x80) ||
      !writeRegister(0x20, 0x9F)) {
    while (true) {
      Serial.println(F("#ERROR,Sensor configuration failed"));
      delay(1000);
    }
  }
  delay(20);
  reportConfiguration();
  lastReportMs = millis();
  nextSampleUs = micros() + intervalUs;
}

void loop() {
  while (Serial.available()) {
    const char incoming = Serial.read();
    if (incoming == '\n') handleCommand();
    else if (incoming != '\r') {
      if (commandLength < sizeof(command) - 1) command[commandLength++] = incoming;
      else commandOverflow = true;
    }
  }

  const unsigned long now = micros();
  if ((long)(now - nextSampleUs) >= 0) {
    const unsigned long lateSlots = (now - nextSampleUs) / intervalUs;
    missedSlots += lateSlots;
    nextSampleUs += (lateSlots + 1) * intervalUs;
    uint8_t status;
    uint8_t raw[6];
    if (!readRegisters(0x27, &status, 1)) readErrors++;
    else if (!(status & 0x08)) missedSlots++;
    else if (!readRegisters(0x28 | 0x80, raw, 6)) readErrors++;
    else {
      // Send compact integer counts; browser converts to g using the header.
      // Read all six bytes to release block-data-update for the next sample.
      char line[40];
      const int length = snprintf(line, sizeof(line), "%lu,%d,%d,%d\n", now,
                                  (int)(int8_t)raw[1], (int)(int8_t)raw[3],
                                  (int)(int8_t)raw[5]);
      if (length > 0 && length < (int)sizeof(line) && Serial.availableForWrite() >= length) {
        Serial.write((const uint8_t*)line, length);
        emitted++;
      } else missedSlots++;
    }
  }

  const unsigned long reportNow = millis();
  if (reportNow - lastReportMs >= 1000 && Serial.availableForWrite() >= 60) {
    Serial.print(F("#STATS,"));
    Serial.print(emitted);
    Serial.print(',');
    Serial.print(reportNow - lastReportMs);
    Serial.print(',');
    Serial.print(missedSlots);
    Serial.print(',');
    Serial.println(readErrors);
    emitted = missedSlots = readErrors = 0;
    lastReportMs = reportNow;
  }
}
