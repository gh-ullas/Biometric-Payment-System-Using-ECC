#include <WiFi.h>
#include <HTTPClient.h>
#include <ArduinoJson.h>
#include <Adafruit_Fingerprint.h>

// mbedTLS Cryptography
#include "mbedtls/entropy.h"
#include "mbedtls/ctr_drbg.h"
#include "mbedtls/ecp.h"
#include "mbedtls/ecdh.h"
#include "mbedtls/pk.h"
#include "mbedtls/md.h"
#include "mbedtls/gcm.h"
#include "mbedtls/base64.h"

// =============================================================================
// CONFIGURATION — Change these before flashing
// =============================================================================
const char* WIFI_SSID     = "Rathikdev";
const char* WIFI_PASSWORD = "asdfghjk";

const char* BACKEND_BASE   = "http://10.62.197.112:8080";
const char* DEVICE_ID      = "esp32_1";

// Derived URLs (built from BACKEND_BASE)
String KEY_EXCHANGE_URL;
String TASK_POLL_URL;
String TASK_COMPLETE_URL;
String PAYMENT_URL;

// =============================================================================
// Crypto contexts
// =============================================================================
mbedtls_entropy_context entropy;
mbedtls_ctr_drbg_context ctr_drbg;
mbedtls_pk_context client_pk;
byte derived_aes_key[32];

// =============================================================================
// Fingerprint sensor — Hardware Serial 2 (RX=16, TX=17)
// =============================================================================
HardwareSerial mySerial(2);
Adafruit_Fingerprint finger = Adafruit_Fingerprint(&mySerial);

// =============================================================================
// Helpers: Base64
// =============================================================================
String base64Encode(const unsigned char* in, size_t in_len) {
    size_t out_len = 0;
    mbedtls_base64_encode(NULL, 0, &out_len, in, in_len);
    if (out_len == 0) return "";
    unsigned char* out = (unsigned char*)malloc(out_len);
    mbedtls_base64_encode(out, out_len, &out_len, in, in_len);
    String result = String((char*)out);
    free(out);
    return result;
}

size_t base64Decode(String b64, unsigned char** out) {
    size_t out_len = 0;
    unsigned char dummy[1];
    mbedtls_base64_decode(dummy, 0, &out_len, (const unsigned char*)b64.c_str(), b64.length());
    if (out_len == 0) { *out = NULL; return 0; }
    *out = (unsigned char*)malloc(out_len);
    size_t real_out_len = 0;
    mbedtls_base64_decode(*out, out_len, &real_out_len, (const unsigned char*)b64.c_str(), b64.length());
    return real_out_len;
}

// =============================================================================
// SETUP
// =============================================================================
void setup() {
    Serial.begin(115200);
    delay(1000);
    Serial.println("\n\n========================================");
    Serial.println("  BIOMETRIC PAYMENT DEVICE (DYNAMIC)");
    Serial.println("========================================");

    // Build URLs from base
    KEY_EXCHANGE_URL = String(BACKEND_BASE) + "/api/keys/exchange";
    TASK_POLL_URL    = String(BACKEND_BASE) + "/api/device/task?deviceId=" + String(DEVICE_ID);
    TASK_COMPLETE_URL = String(BACKEND_BASE) + "/api/device/complete";
    PAYMENT_URL      = String(BACKEND_BASE) + "/api/payment/biometric-secure";

    connectWiFi();

    // Init fingerprint sensor
    mySerial.begin(57600, SERIAL_8N1, 16, 17);
    finger.begin(57600);
    if (finger.verifyPassword()) {
        Serial.println("[SENSOR] R307S fingerprint sensor ready");
    } else {
        Serial.println("[SENSOR] ERROR: Fingerprint sensor not found!");
        while (1) { delay(1); }
    }

    // Init crypto RNG
    mbedtls_entropy_init(&entropy);
    mbedtls_ctr_drbg_init(&ctr_drbg);
    mbedtls_pk_init(&client_pk);
    const char* seed = "BiometricPaymentSeed123";
    mbedtls_ctr_drbg_seed(&ctr_drbg, mbedtls_entropy_func, &entropy, (const unsigned char*)seed, strlen(seed));

    // Perform ECC handshake with backend
    if (!performHandshake()) {
        Serial.println("[FATAL] ECC handshake failed! Halting.");
        while (true) { delay(1000); }
    }

    Serial.println("\n[READY] Device initialized. Polling backend for tasks...\n");
}

// =============================================================================
// MAIN LOOP — Poll backend for tasks
// =============================================================================
void loop() {
    if (WiFi.status() != WL_CONNECTED) {
        Serial.println("[WIFI] Reconnecting...");
        connectWiFi();
    }

    HTTPClient http;
    http.begin(TASK_POLL_URL);
    int httpCode = http.GET();

    if (httpCode == 200) {
        String response = http.getString();
        http.end();

        StaticJsonDocument<512> doc;
        deserializeJson(doc, response);

        const char* taskType = doc["task"];

        if (strcmp(taskType, "NONE") == 0) {
            // No task — wait and poll again
            delay(2000);
            return;
        }

        const char* taskId = doc["taskId"];
        const char* phone = doc["phone"];
        const char* merchantId = doc["merchantId"];
        double amount = doc["amount"] | 0.0;

        Serial.println("\n────────────────────────────────────");
        Serial.printf("[TASK] Type: %s | ID: %s\n", taskType, taskId);

        if (strcmp(taskType, "ENROLL") == 0) {
            Serial.printf("[ENROLL] Enrolling fingerprint for phone: %s\n", phone);
            handleEnrollment(String(taskId));
        }
        else if (strcmp(taskType, "PAYMENT") == 0) {
            Serial.printf("[PAYMENT] Amount: ₹%.2f | Merchant: %s\n", amount, merchantId);
            handlePayment(String(taskId), String(merchantId), amount);
        }

    } else {
        http.end();
        Serial.printf("[POLL] Backend unreachable. Code: %d\n", httpCode);
        delay(3000);
    }
}

// =============================================================================
// ENROLLMENT: Capture finger → Store → Send templateId to backend
// =============================================================================
void handleEnrollment(String taskId) {
    // Find next available template slot
    finger.getTemplateCount();
    uint8_t newId = finger.templateCount + 1;
    Serial.printf("[ENROLL] Next available slot: %d\n", newId);

    // --- First capture ---
    Serial.println("[ENROLL] Place your finger on the sensor...");
    int p = -1;
    unsigned long startTime = millis();
    while (p != FINGERPRINT_OK) {
        p = finger.getImage();
        if (millis() - startTime > 30000) {
            Serial.println("[ENROLL] Timeout waiting for finger");
            reportTaskFailed(taskId);
            return;
        }
        delay(50);
    }

    p = finger.image2Tz(1);
    if (p != FINGERPRINT_OK) {
        Serial.println("[ENROLL] Error processing first image");
        reportTaskFailed(taskId);
        return;
    }

    Serial.println("[ENROLL] First capture OK. Remove finger...");
    delay(2000);

    // Wait for finger removal
    while (finger.getImage() != FINGERPRINT_NOFINGER) { delay(50); }

    // --- Second capture ---
    Serial.println("[ENROLL] Place SAME finger again...");
    p = -1;
    startTime = millis();
    while (p != FINGERPRINT_OK) {
        p = finger.getImage();
        if (millis() - startTime > 30000) {
            Serial.println("[ENROLL] Timeout waiting for second scan");
            reportTaskFailed(taskId);
            return;
        }
        delay(50);
    }

    p = finger.image2Tz(2);
    if (p != FINGERPRINT_OK) {
        Serial.println("[ENROLL] Error processing second image");
        reportTaskFailed(taskId);
        return;
    }

    // --- Create model ---
    p = finger.createModel();
    if (p != FINGERPRINT_OK) {
        Serial.println("[ENROLL] FAILED: Fingerprints did not match. Try again.");
        reportTaskFailed(taskId);
        return;
    }

    // --- Store model ---
    p = finger.storeModel(newId);
    if (p != FINGERPRINT_OK) {
        Serial.println("[ENROLL] Error storing fingerprint in sensor");
        reportTaskFailed(taskId);
        return;
    }

    Serial.printf("[ENROLL] SUCCESS! Stored as template ID: %d\n", newId);

    // --- Report to backend ---
    StaticJsonDocument<256> doc;
    doc["taskId"] = taskId;
    doc["templateId"] = newId;
    String body;
    serializeJson(doc, body);

    HTTPClient http;
    http.begin(TASK_COMPLETE_URL);
    http.addHeader("Content-Type", "application/json");
    int code = http.POST(body);

    if (code == 200) {
        Serial.println("[ENROLL] Backend updated. Fingerprint linked to user.");
    } else {
        Serial.printf("[ENROLL] Backend error: %d\n", code);
        Serial.println(http.getString());
    }
    http.end();

    delay(3000);
}

// =============================================================================
// PAYMENT: Match finger → Encrypt → Send secure payment
// =============================================================================
void handlePayment(String taskId, String merchantId, double amount) {

    Serial.println("[PAYMENT] Waiting for fingerprint authentication...");

    // Wait for fingerprint match
    int templateId = -1;
    unsigned long startTime = millis();

    while (templateId < 0) {
        if (millis() - startTime > 30000) {
            Serial.println("[PAYMENT] Timeout waiting for fingerprint");
            reportTaskFailed(taskId);
            return;
        }

        int p = finger.getImage();
        if (p != FINGERPRINT_OK) { delay(50); continue; }

        p = finger.image2Tz();
        if (p != FINGERPRINT_OK) { continue; }

        p = finger.fingerFastSearch();
        if (p == FINGERPRINT_OK) {
            templateId = finger.fingerID;
        } else {
            Serial.println("[PAYMENT] Fingerprint not recognized. Try again.");
        }
    }

    Serial.printf("[PAYMENT] Authenticated. Template ID: %d\n", templateId);

    // --- Build payload ---
    StaticJsonDocument<256> payloadDoc;
    payloadDoc["templateId"] = templateId;
    payloadDoc["merchantId"] = merchantId;
    payloadDoc["amount"] = amount;

    String rawJson;
    serializeJson(payloadDoc, rawJson);
    Serial.printf("[PAYMENT] Plaintext: %s\n", rawJson.c_str());

    // --- Encrypt with AES-256-GCM ---
    const unsigned char* plaintext = (const unsigned char*)rawJson.c_str();
    size_t pt_len = rawJson.length();

    unsigned char iv[12];
    unsigned char tag[16];
    unsigned char* ciphertext = (unsigned char*)malloc(pt_len);

    if (!encryptData(plaintext, pt_len, iv, ciphertext, tag)) {
        Serial.println("[PAYMENT] AES encryption failed!");
        free(ciphertext);
        reportTaskFailed(taskId);
        return;
    }

    String encIv = base64Encode(iv, 12);
    String encCiphertext = base64Encode(ciphertext, pt_len);
    String encTag = base64Encode(tag, 16);
    free(ciphertext);

    // --- Send encrypted payload ---
    StaticJsonDocument<512> reqDoc;
    reqDoc["deviceId"] = DEVICE_ID;
    reqDoc["iv"] = encIv;
    reqDoc["ciphertext"] = encCiphertext;
    reqDoc["tag"] = encTag;

    String reqString;
    serializeJson(reqDoc, reqString);

    Serial.println("[PAYMENT] Sending AES-GCM encrypted payload...");

    HTTPClient http;
    http.begin(PAYMENT_URL);
    http.addHeader("Content-Type", "application/json");
    int httpCode = http.POST(reqString);

    if (httpCode == 200) {
        Serial.println("[PAYMENT] ✅ Payment authorized by backend!");
        Serial.println(http.getString());

        // Mark task complete
        http.end();
        StaticJsonDocument<256> completeDoc;
        completeDoc["taskId"] = taskId;
        completeDoc["templateId"] = templateId;
        String completeBody;
        serializeJson(completeDoc, completeBody);

        HTTPClient http2;
        http2.begin(TASK_COMPLETE_URL);
        http2.addHeader("Content-Type", "application/json");
        http2.POST(completeBody);
        http2.end();

    } else {
        Serial.printf("[PAYMENT] ❌ Rejected. Code: %d\n", httpCode);
        Serial.println(http.getString());
        http.end();
        reportTaskFailed(taskId);
    }

    delay(5000);
}

// =============================================================================
// Report task failure to backend
// =============================================================================
void reportTaskFailed(String taskId) {
    // We don't have a dedicated fail endpoint, but we can log locally
    Serial.printf("[TASK] Task %s failed.\n", taskId.c_str());
}

// =============================================================================
// WiFi connection
// =============================================================================
void connectWiFi() {
    Serial.printf("[WIFI] Connecting to %s", WIFI_SSID);
    WiFi.begin(WIFI_SSID, WIFI_PASSWORD);
    while (WiFi.status() != WL_CONNECTED) {
        delay(500);
        Serial.print(".");
    }
    Serial.printf("\n[WIFI] Connected! IP: %s\n", WiFi.localIP().toString().c_str());
}

// =============================================================================
// ECC HANDSHAKE — ECDH key exchange with backend
// =============================================================================
bool performHandshake() {
    Serial.println("\n[HANDSHAKE] Generating secp256r1 key pair...");

    mbedtls_pk_setup(&client_pk, mbedtls_pk_info_from_type(MBEDTLS_PK_ECKEY));
    mbedtls_ecp_gen_key(MBEDTLS_ECP_DP_SECP256R1, mbedtls_pk_ec(client_pk), mbedtls_ctr_drbg_random, &ctr_drbg);

    unsigned char pub_der[256];
    int len = mbedtls_pk_write_pubkey_der(&client_pk, pub_der, sizeof(pub_der));
    if (len <= 0) {
        Serial.println("[HANDSHAKE] PK write failed");
        return false;
    }

    unsigned char* actual_der = pub_der + sizeof(pub_der) - len;
    String myPubB64 = base64Encode(actual_der, len);

    StaticJsonDocument<512> doc;
    doc["deviceId"] = DEVICE_ID;
    doc["publicKey"] = myPubB64;
    String requestBody;
    serializeJson(doc, requestBody);

    HTTPClient http;
    http.begin(KEY_EXCHANGE_URL);
    http.addHeader("Content-Type", "application/json");

    Serial.println("[HANDSHAKE] Sending public key to backend...");
    int httpCode = http.POST(requestBody);

    if (httpCode != 200) {
        Serial.printf("[HANDSHAKE] Failed. Code: %d\n", httpCode);
        http.end();
        return false;
    }

    String payload = http.getString();
    http.end();

    StaticJsonDocument<512> respDoc;
    deserializeJson(respDoc, payload);
    const char* srvPubB64 = respDoc["serverPublicKey"];

    if (!srvPubB64) {
        Serial.println("[HANDSHAKE] Missing server public key in response");
        return false;
    }

    // Parse server public key
    unsigned char* server_der = NULL;
    size_t server_der_len = base64Decode(String(srvPubB64), &server_der);

    mbedtls_pk_context server_pk;
    mbedtls_pk_init(&server_pk);
    if (mbedtls_pk_parse_public_key(&server_pk, server_der, server_der_len) != 0) {
        Serial.println("[HANDSHAKE] Failed to parse server PK");
        free(server_der);
        return false;
    }
    free(server_der);

    // Compute shared secret via ECDH
    mbedtls_ecdh_context ecdh;
    mbedtls_ecdh_init(&ecdh);
    mbedtls_ecdh_setup(&ecdh, mbedtls_pk_ec(client_pk)->grp.id);
    mbedtls_mpi_copy(&ecdh.d, &mbedtls_pk_ec(client_pk)->d);
    mbedtls_ecp_copy(&ecdh.Qp, &mbedtls_pk_ec(server_pk)->Q);

    size_t olen = 0;
    unsigned char sharedSecret[32];

    if (mbedtls_ecdh_calc_secret(&ecdh, &olen, sharedSecret, sizeof(sharedSecret), mbedtls_ctr_drbg_random, &ctr_drbg) != 0) {
        Serial.println("[HANDSHAKE] ECDH compute failed");
        return false;
    }

    // Derive AES-256 key via SHA-256
    mbedtls_md_context_t md_ctx;
    mbedtls_md_init(&md_ctx);
    mbedtls_md_setup(&md_ctx, mbedtls_md_info_from_type(MBEDTLS_MD_SHA256), 0);
    mbedtls_md_starts(&md_ctx);
    mbedtls_md_update(&md_ctx, sharedSecret, olen);
    mbedtls_md_finish(&md_ctx, derived_aes_key);
    mbedtls_md_free(&md_ctx);

    Serial.println("[HANDSHAKE] ✅ Success! AES-256 session key derived.");
    return true;
}

// =============================================================================
// AES-256-GCM Encryption
// =============================================================================
bool encryptData(const unsigned char* plaintext, size_t pt_len,
                 unsigned char* iv, unsigned char* ciphertext, unsigned char* tag) {

    mbedtls_ctr_drbg_random(&ctr_drbg, iv, 12);

    mbedtls_gcm_context gcm;
    mbedtls_gcm_init(&gcm);
    mbedtls_gcm_setkey(&gcm, MBEDTLS_CIPHER_ID_AES, derived_aes_key, 256);

    int ret = mbedtls_gcm_crypt_and_tag(
        &gcm, MBEDTLS_GCM_ENCRYPT,
        pt_len,
        iv, 12,
        NULL, 0,
        plaintext, ciphertext,
        16, tag
    );

    mbedtls_gcm_free(&gcm);
    return ret == 0;
}
