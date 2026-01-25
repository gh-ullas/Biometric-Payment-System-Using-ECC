#include <WiFi.h>
#include <HTTPClient.h>

#include "mbedtls/pk.h"
#include "mbedtls/ecp.h"
#include "mbedtls/entropy.h"
#include "mbedtls/ctr_drbg.h"

/* ---------- WiFi ---------- */
const char* ssid = "vivo 1921";
const char* password = "87654321";

/* ---------- Backend ---------- */
const char* KEY_URL = "http://192.168.43.18:8080/api/keys/public";

/* ---------- mbedTLS contexts ---------- */
mbedtls_pk_context esp32Key;
mbedtls_entropy_context entropy;
mbedtls_ctr_drbg_context ctr_drbg;

/* IMPORTANT: unique name (NOT 'pers') */
const char* ecc_personalization = "esp32_ecc_personalization";

void setup() {
  Serial.begin(115200);
  delay(2000);

  Serial.println("ESP32 ECC Key Generation Test (FINAL)");

  /* -------- WiFi connect -------- */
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

  /* -------- Fetch backend public key -------- */
  HTTPClient http;
  http.begin(KEY_URL);
  int httpCode = http.GET();

  if (httpCode != 200) {
    Serial.println("Failed to fetch backend public key");
    http.end();
    return;
  }

  String response = http.getString();
  http.end();

  Serial.println("Backend public key received:");
  Serial.println(response);

  /* -------- Initialize crypto -------- */
  mbedtls_pk_init(&esp32Key);
  mbedtls_entropy_init(&entropy);
  mbedtls_ctr_drbg_init(&ctr_drbg);

  int ret = mbedtls_ctr_drbg_seed(
      &ctr_drbg,
      mbedtls_entropy_func,
      &entropy,
      (const unsigned char*)ecc_personalization,
      strlen(ecc_personalization)
  );

  if (ret != 0) {
    Serial.println("RNG seed failed");
    return;
  }

  /* -------- Setup ECC key context -------- */
  ret = mbedtls_pk_setup(
      &esp32Key,
      mbedtls_pk_info_from_type(MBEDTLS_PK_ECKEY)
  );

  if (ret != 0) {
    Serial.println("PK setup failed");
    return;
  }

  /* -------- Generate ECC key pair -------- */
  ret = mbedtls_ecp_gen_key(
      MBEDTLS_ECP_DP_SECP256R1,
      mbedtls_pk_ec(esp32Key),
      mbedtls_ctr_drbg_random,
      &ctr_drbg
  );

  if (ret != 0) {
    Serial.println("ECC key generation failed");
    return;
  }

  Serial.println("ESP32 ECC key pair generated successfully");
}

void loop() {
  // nothing here
}
