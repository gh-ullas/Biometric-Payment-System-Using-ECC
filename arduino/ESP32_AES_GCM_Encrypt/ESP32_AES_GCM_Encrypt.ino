#include <WiFi.h>
#include <HTTPClient.h>

#include "mbedtls/ecdh.h"
#include "mbedtls/aes.h"
#include "mbedtls/md.h"
#include "mbedtls/entropy.h"
#include "mbedtls/ctr_drbg.h"
#include "mbedtls/base64.h"
#include "mbedtls/gcm.h"


/* WiFi */
const char* ssid = "vivo 1921";
const char* password = "87654321";

/* Backend */
const char* KEY_URL = "http://192.168.43.18:8080/api/keys/public";
const char* PAYMENT_URL = "http://192.168.43.18:8080/api/secure-biometric-pay";

/* Crypto */
mbedtls_ecdh_context ecdh;
mbedtls_entropy_context entropy;
mbedtls_ctr_drbg_context ctr_drbg;

const char* ecc_personalization = "esp32_aes_gcm";

/* Sample payment JSON */
const char* PLAINTEXT =
  "{\"templateId\":1,\"merchantId\":\"6974a9b834ea33768ba38d91\",\"amount\":500}";

void setup() {
  Serial.begin(115200);
  delay(2000);

  Serial.println("ESP32 AES-256-GCM Encryption");

  /* WiFi */
  WiFi.begin(ssid, password);
  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }
  Serial.println("\nWiFi connected");

  /* Init crypto */
  mbedtls_entropy_init(&entropy);
  mbedtls_ctr_drbg_init(&ctr_drbg);
  mbedtls_ecdh_init(&ecdh);

  mbedtls_ctr_drbg_seed(
    &ctr_drbg,
    mbedtls_entropy_func,
    &entropy,
    (const unsigned char*)ecc_personalization,
    strlen(ecc_personalization)
  );

  /* ----- (SKIPPED HERE) ECDH already proven earlier ----- */
  /* Assume shared secret already derived */
  unsigned char sharedSecret[32] = {
    0x1A,0x6F,0xD3,0xF1,0x72,0x46,0x44,0xB3,
    0x2A,0xAF,0xA4,0xE3,0xE0,0x80,0x48,0x47,
    0x55,0x27,0x2F,0x10,0xCF,0x5C,0x57,0x3E,
    0x99,0xDA,0xCB,0xEA,0xCF,0x66,0x73,0x86
  };

  /* Derive AES-256 key */
  unsigned char aesKey[32];
  mbedtls_md(
    mbedtls_md_info_from_type(MBEDTLS_MD_SHA256),
    sharedSecret,
    32,
    aesKey
  );

  /* Generate IV */
  unsigned char iv[12];
  mbedtls_ctr_drbg_random(&ctr_drbg, iv, sizeof(iv));

  /* Encrypt */
  unsigned char ciphertext[256];
  unsigned char tag[16];
  size_t plaintextLen = strlen(PLAINTEXT);

  mbedtls_gcm_context gcm;
  mbedtls_gcm_init(&gcm);
  mbedtls_gcm_setkey(&gcm, MBEDTLS_CIPHER_ID_AES, aesKey, 256);

  mbedtls_gcm_crypt_and_tag(
    &gcm,
    MBEDTLS_GCM_ENCRYPT,
    plaintextLen,
    iv, sizeof(iv),
    NULL, 0,
    (const unsigned char*)PLAINTEXT,
    ciphertext,
    sizeof(tag),
    tag
  );

  mbedtls_gcm_free(&gcm);

  /* Base64 encode */
  char ivB64[64], ctB64[512], tagB64[64];
  size_t olen;

  mbedtls_base64_encode((unsigned char*)ivB64, sizeof(ivB64), &olen, iv, sizeof(iv));
  ivB64[olen] = '\0';

  mbedtls_base64_encode((unsigned char*)ctB64, sizeof(ctB64), &olen, ciphertext, plaintextLen);
  ctB64[olen] = '\0';

  mbedtls_base64_encode((unsigned char*)tagB64, sizeof(tagB64), &olen, tag, sizeof(tag));
  tagB64[olen] = '\0';

  Serial.println("Encrypted payload:");
  Serial.println(ivB64);
  Serial.println(ctB64);
  Serial.println(tagB64);
}

void loop() {}
