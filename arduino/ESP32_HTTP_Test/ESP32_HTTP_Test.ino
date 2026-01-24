#include <WiFi.h>
#include <HTTPClient.h>

const char* ssid = "vivo 1921";
const char* password = "87654321";

void setup() {
  Serial.begin(115200);
  delay(2000); // give time for serial monitor

  Serial.println("ESP32 starting...");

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

  HTTPClient http;
  String url = "http://192.168.43.18:8080/api/fingerprint/receive";

  http.begin(url);
  http.addHeader("Content-Type", "application/json");

  String jsonPayload = "{\"templateId\":1}";
  Serial.println("Sending HTTP POST...");

  int httpResponseCode = http.POST(jsonPayload);

  Serial.print("HTTP Response code: ");
  Serial.println(httpResponseCode);

  http.end();

  Serial.println("Done sending data");
}

void loop() {
  // keep alive so serial monitor stays active
  delay(1000);
}
