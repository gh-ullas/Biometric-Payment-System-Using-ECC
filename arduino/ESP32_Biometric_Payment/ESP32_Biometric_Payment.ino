#include <WiFi.h>
#include <HTTPClient.h>
#include <Adafruit_Fingerprint.h>

/* -------- WiFi details -------- */
const char* ssid = "vivo 1921";
const char* password = "87654321";

/* -------- Payment details -------- */
const char* MERCHANT_ID = "6974af53088700989b4c6a2d";
const double AMOUNT = 100.0;

/* -------- Fingerprint -------- */
HardwareSerial FingerSerial(2);
Adafruit_Fingerprint finger = Adafruit_Fingerprint(&FingerSerial);

/* -------- Backend -------- */
const char* PAYMENT_URL =
  "http://192.168.43.18:8080/api/biometric-payments";

void setup() {
  Serial.begin(115200);
  delay(2000);

  Serial.println("ESP32 Biometric Payment Starting...");

  /* Fingerprint init */
  FingerSerial.begin(57600, SERIAL_8N1, 16, 17);
  finger.begin(57600);

  if (!finger.verifyPassword()) {
    Serial.println("Fingerprint sensor NOT detected");
    while (1);
  }
  Serial.println("Fingerprint sensor ready");

  /* WiFi init */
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
    Serial.print("Fingerprint matched. Template ID: ");
    Serial.println(templateId);

    sendPayment(templateId);

    Serial.println("Waiting before next transaction...");
    delay(8000);   // avoid double payment
  }

  delay(1000);
}

/* -------- Fingerprint matching -------- */
int getFingerprintID() {
  uint8_t p = finger.getImage();
  if (p != FINGERPRINT_OK) return -1;

  p = finger.image2Tz();
  if (p != FINGERPRINT_OK) return -1;

  p = finger.fingerFastSearch();
  if (p != FINGERPRINT_OK) return -1;

  return finger.fingerID;
}

/* -------- Send payment -------- */
void sendPayment(int templateId) {
  if (WiFi.status() != WL_CONNECTED) {
    Serial.println("WiFi not connected");
    return;
  }

  HTTPClient http;
  http.begin(PAYMENT_URL);
  http.addHeader("Content-Type", "application/json");

  String jsonPayload =
    "{"
    "\"templateId\":" + String(templateId) + "," +
    "\"merchantId\":\"" + String(MERCHANT_ID) + "\"," +
    "\"amount\":" + String(AMOUNT, 2) +
    "}";

  Serial.println("Sending payment request:");
  Serial.println(jsonPayload);

  int httpResponseCode = http.POST(jsonPayload);

  Serial.print("Payment API response code: ");
  Serial.println(httpResponseCode);

  http.end();
}
