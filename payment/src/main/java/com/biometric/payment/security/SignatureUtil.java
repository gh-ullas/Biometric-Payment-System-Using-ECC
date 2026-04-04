package com.biometric.payment.security;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;

/**
 * Manual Razorpay signature verification using HMAC-SHA256.
 * Does NOT depend on Razorpay SDK Utils — gives us full control.
 */
public class SignatureUtil {

    private static final String HMAC_SHA256 = "HmacSHA256";

    /**
     * Verifies Razorpay payment signature.
     *
     * @param orderId   Razorpay order ID
     * @param paymentId Razorpay payment ID
     * @param signature Razorpay signature from frontend callback
     * @param secret    Razorpay API secret
     * @return true if signature is valid
     */
    public static boolean verifyRazorpaySignature(
            String orderId,
            String paymentId,
            String signature,
            String secret
    ) {
        try {
            // Step 1: Create the data string: orderId|paymentId
            String data = orderId + "|" + paymentId;

            // Step 2: Compute HMAC-SHA256
            Mac mac = Mac.getInstance(HMAC_SHA256);
            SecretKeySpec secretKey = new SecretKeySpec(
                    secret.getBytes(StandardCharsets.UTF_8),
                    HMAC_SHA256
            );
            mac.init(secretKey);
            byte[] hash = mac.doFinal(data.getBytes(StandardCharsets.UTF_8));

            // Step 3: Convert to hex string
            String generatedSignature = bytesToHex(hash);

            // Step 4: Compare (constant-time to prevent timing attacks)
            return constantTimeEquals(generatedSignature, signature);

        } catch (Exception e) {
            return false;
        }
    }

    private static String bytesToHex(byte[] bytes) {
        StringBuilder sb = new StringBuilder();
        for (byte b : bytes) {
            sb.append(String.format("%02x", b));
        }
        return sb.toString();
    }

    /**
     * Constant-time string comparison to prevent timing-based side-channel attacks.
     */
    private static boolean constantTimeEquals(String a, String b) {
        if (a.length() != b.length()) {
            return false;
        }
        int result = 0;
        for (int i = 0; i < a.length(); i++) {
            result |= a.charAt(i) ^ b.charAt(i);
        }
        return result == 0;
    }
}
