#include <WiFi.h>
#include <HTTPClient.h>
#include <Adafruit_Fingerprint.h>

const char* ssid = "vivo 1921";
const char* password = "87654321";

HardwareSerial FingerSerial(2);
Adafruit_Fingerprint finger = Adafruit_Fingerprint(&FingerSerial);

void setup() {
  Serial.begin(115200);
  delay(2000);

  Serial.println("ESP32 starting...");

  // Fingerprint sensor init
  FingerSerial.begin(57600, SERIAL_8N1, 16, 17);
  finger.begin(57600);

  if (!finger.verifyPassword()) {
    Serial.println("Fingerprint sensor NOT detected");
    while (1);
  }
  Serial.println("Fingerprint sensor ready");

  // WiFi init
  WiFi.begin(ssid, password);
  Serial.print("Connecting to WiFi");

  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }

  Serial.println();
  Serial.println("WiFi connected");
  Serial.print("ESP32 IP: ");
  Serial.println(WiFi.localIP());
}

void loop() {
  int templateId = getFingerprintID();

  if (templateId != -1) {
    Serial.print("Matched Template ID: ");
    Serial.println(templateId);

    sendToBackend(templateId);

    delay(5000); // avoid duplicate sends
  }

  delay(1000);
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

void sendToBackend(int templateId) {
  if (WiFi.status() != WL_CONNECTED) {
    Serial.println("WiFi not connected");
    return;
  }

  HTTPClient http;
  String url = "http://192.168.43.18:8080/api/fingerprint/receive";

  http.begin(url);
  http.addHeader("Content-Type", "application/json");

  String jsonPayload = "{\"templateId\":" + String(templateId) + "}";

  Serial.println("Sending fingerprint ID to backend...");
  int httpResponseCode = http.POST(jsonPayload);

  Serial.print("HTTP Response code: ");
  Serial.println(httpResponseCode);

  http.end();
}
