#include <Adafruit_Fingerprint.h>

HardwareSerial FingerSerial(2);
Adafruit_Fingerprint finger = Adafruit_Fingerprint(&FingerSerial);

uint8_t enrollId = 1;

void setup() {
  Serial.begin(115200);
  FingerSerial.begin(57600, SERIAL_8N1, 16, 17);

  finger.begin(57600);

  if (!finger.verifyPassword()) {
    Serial.println("Sensor not detected");
    while (1);
  }

  Serial.println("R307S ready for enrollment");
}

void loop() {
  if (enrollFingerprint(enrollId)) {
    Serial.print("Enrollment successful. Template ID: ");
    Serial.println(enrollId);
    enrollId++;   // increment ONLY on success
  } else {
    Serial.println("Enrollment failed. Try again.");
  }

  delay(5000);
}

bool enrollFingerprint(uint8_t id) {
  int p = -1;

  Serial.println("Place finger on sensor");
  while (p != FINGERPRINT_OK) {
    p = finger.getImage();
  }

  finger.image2Tz(1);
  Serial.println("Remove finger");
  delay(2000);

  Serial.println("Place SAME finger again");
  p = -1;
  while (p != FINGERPRINT_OK) {
    p = finger.getImage();
  }

  finger.image2Tz(2);

  p = finger.createModel();
  if (p != FINGERPRINT_OK) {
    Serial.println("Fingerprints did NOT match");
    return false;
  }

  p = finger.storeModel(id);
  if (p != FINGERPRINT_OK) {
    Serial.println("Error storing fingerprint");
    return false;
  }

  return true;
}
