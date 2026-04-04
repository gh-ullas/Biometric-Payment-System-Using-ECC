#include <Adafruit_Fingerprint.h>

HardwareSerial FingerSerial(2);
Adafruit_Fingerprint finger = Adafruit_Fingerprint(&FingerSerial);

void setup() {
  Serial.begin(115200);
  FingerSerial.begin(57600, SERIAL_8N1, 16, 17);

  finger.begin(57600);

  if (finger.verifyPassword()) {
    Serial.println("R307S ready for matching");
  } else {
    Serial.println("Sensor not detected");
    while (1);
  }
}

void loop() {
  int id = getFingerprintID();

  if (id != -1) {
    Serial.print("Matched Template ID: ");
    Serial.println(id);
  } else {
    Serial.println("No match found");
  }

  delay(2000);
}

int getFingerprintID() {
  uint8_t p = finger.getImage();
  if (p != FINGERPRINT_OK) return -1;

  p = finger.image2Tz();
  if (p != FINGERPRINT_OK) return -1;

  p = finger.fingerFastSearch();
  if (p != FINGERPRINT_OK) return -1;

  return finger.fingerID;
}
