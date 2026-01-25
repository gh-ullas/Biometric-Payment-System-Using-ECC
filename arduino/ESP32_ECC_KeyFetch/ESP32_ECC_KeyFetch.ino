#include <WiFi.h>
#include <HTTPClient.h>

const char* ssid = "vivo 1921";
const char* password = "87654321";

const char* KEY_URL = "http://192.168.43.18:8080/api/keys/public";

void setup() {
  Serial.begin(115200);
  delay(2000);

  Serial.println("ESP32 ECC Key Fetch Test");

  WiFi.begin(ssid, password);
  Serial.print("Connecting to WiFi");

  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }

  Serial.println();
  Serial.println("WiFi connected");

  HTTPClient http;
  http.begin(KEY_URL);

  int code = http.GET();

  if (code == 200) {
    String payload = http.getString();
    Serial.println("Public key response:");
    Serial.println(payload);
  } else {
    Serial.print("Failed to fetch key. HTTP code: ");
    Serial.println(code);
  }

  http.end();
}

void loop() {
}
