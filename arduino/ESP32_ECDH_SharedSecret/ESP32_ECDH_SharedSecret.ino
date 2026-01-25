#include <WiFi.h>
#include <HTTPClient.h>

#include "mbedtls/ecdh.h"
#include "mbedtls/pk.h"
#include "mbedtls/entropy.h"
#include "mbedtls/ctr_drbg.h"
#include "mbedtls/base64.h"
#include "mbedtls/md.h"

/* WiFi */
const char* ssid = "vivo 1921";
const char* password = "87654321";

/* Backend */
const char* KEY_URL = "http://192.168.43.18:8080/api/keys/public";

/* Crypto */
mbedtls_ecdh_context ctx;
mbedtls_entropy_context entropy;
mbedtls_ctr_drbg_context ctr_drbg;

const char* ecc_personalization = "esp32_ecdh_safe";

void setup() {
  Serial.begin(115200);
  delay(2000);

  Serial.println("ESP32 ECDH Shared Secret Test (SAFE)");
  Serial.println("----------------------------------");

  /* WiFi */
  WiFi.begin(ssid, password);
  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }
  Serial.println("\nWiFi connected");

  /* Fetch backend public key */
  HTTPClient http;
  http.begin(KEY_URL);
  if (http.GET() != 200) {
    Serial.println("Failed to fetch backend public key");
    return;
  }

  String response = http.getString();
  http.end();

  int start = response.indexOf(":\"") + 2;
  int end = response.lastIndexOf("\"");
  String base64Key = response.substring(start, end);

  /* Decode Base64 */
  unsigned char derKey[200];
  size_t derLen;

  if (mbedtls_base64_decode(
        derKey, sizeof(derKey), &derLen,
        (const unsigned char*)base64Key.c_str(),
        base64Key.length()) != 0) {
    Serial.println("Base64 decode failed");
    return;
  }

  Serial.println("Backend public key decoded");

  /* Init crypto */
  mbedtls_ecdh_init(&ctx);
  mbedtls_entropy_init(&entropy);
  mbedtls_ctr_drbg_init(&ctr_drbg);

  if (mbedtls_ctr_drbg_seed(
        &ctr_drbg,
        mbedtls_entropy_func,
        &entropy,
        (const unsigned char*)ecc_personalization,
        strlen(ecc_personalization)) != 0) {
    Serial.println("RNG seed failed");
    return;
  }

  /* Load curve */
  mbedtls_ecp_group_load(&ctx.grp, MBEDTLS_ECP_DP_SECP256R1);

  /* Generate ESP32 keypair */
  mbedtls_ecdh_gen_public(
      &ctx.grp,
      &ctx.d,
      &ctx.Q,
      mbedtls_ctr_drbg_random,
      &ctr_drbg
  );

  Serial.println("ESP32 key pair generated");

  /* Load backend public key */
  mbedtls_pk_context backendKey;
  mbedtls_pk_init(&backendKey);

  if (mbedtls_pk_parse_public_key(&backendKey, derKey, derLen) != 0) {
    Serial.println("Failed to parse backend public key");
    return;
  }

  mbedtls_ecp_copy(&ctx.Qp, &mbedtls_pk_ec(backendKey)->Q);
  Serial.println("Backend public key loaded");

  /* Compute shared secret */
  unsigned char secret[32];
  size_t secretLen;

  if (mbedtls_ecdh_calc_secret(
        &ctx,
        &secretLen,
        secret,
        sizeof(secret),
        mbedtls_ctr_drbg_random,
        &ctr_drbg) != 0) {
    Serial.println("ECDH failed");
    return;
  }

  Serial.println("ECDH shared secret derived");

  /* Hash for display */
  unsigned char hash[32];
  mbedtls_md(
      mbedtls_md_info_from_type(MBEDTLS_MD_SHA256),
      secret,
      secretLen,
      hash
  );

  Serial.print("Shared secret SHA-256: ");
  for (int i = 0; i < 32; i++) {
    Serial.printf("%02X", hash[i]);
  }
  Serial.println();
}

void loop() {}
