package com.biometric.payment.security;

import javax.crypto.Cipher;
import javax.crypto.spec.GCMParameterSpec;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.util.Base64;

public class AESUtil {

    private static final String ALGORITHM = "AES/GCM/NoPadding";
    private static final int TAG_LENGTH_BIT = 128;

    /**
     * Decrypts AES-256-GCM encrypted payload from the ESP32.
     * 
     * @param base64Ciphertext The encrypted JSON string in Base64
     * @param base64Iv         The Initialization Vector in Base64
     * @param base64Tag        The GCM Authentication Tag in Base64
     * @param key              The 256-bit AES key derived via SHA-256
     * @return                 The decrypted JSON payload
     * @throws Exception       If decryption or authentication fails
     */
    public static String decrypt(String base64Ciphertext, String base64Iv, String base64Tag, byte[] key) throws Exception {
        byte[] ciphertext = Base64.getDecoder().decode(base64Ciphertext);
        byte[] iv = Base64.getDecoder().decode(base64Iv);
        byte[] tag = Base64.getDecoder().decode(base64Tag);

        // In Java, Cipher.getInstance("AES/GCM/NoPadding") expects the ciphertext and authentication tag
        // to be concatenated together: [ciphertext | tag]
        byte[] encryptedMessage = new byte[ciphertext.length + tag.length];
        System.arraycopy(ciphertext, 0, encryptedMessage, 0, ciphertext.length);
        System.arraycopy(tag, 0, encryptedMessage, ciphertext.length, tag.length);

        Cipher cipher = Cipher.getInstance(ALGORITHM);
        SecretKeySpec keySpec = new SecretKeySpec(key, "AES");
        GCMParameterSpec gcmSpec = new GCMParameterSpec(TAG_LENGTH_BIT, iv);
        
        cipher.init(Cipher.DECRYPT_MODE, keySpec, gcmSpec);
        
        byte[] decryptedBytes = cipher.doFinal(encryptedMessage);
        return new String(decryptedBytes, StandardCharsets.UTF_8);
    }
}
