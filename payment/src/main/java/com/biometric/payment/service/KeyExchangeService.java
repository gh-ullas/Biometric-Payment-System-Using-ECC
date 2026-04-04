package com.biometric.payment.service;

import org.springframework.stereotype.Service;

import javax.crypto.KeyAgreement;
import java.security.*;
import java.security.spec.X509EncodedKeySpec;
import java.util.Base64;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class KeyExchangeService {

    // Simple in-memory map to store the shared secret for each hardware device
    private final ConcurrentHashMap<String, byte[]> deviceSharedSecrets = new ConcurrentHashMap<>();

    private static final String EC_ALGORITHM = "EC";
    private static final String KEY_AGREEMENT_ALGORITHM = "ECDH";

    /**
     * Performs an ECDH handshake with the device's public key.
     * Generates an ephemeral server key pair, computes the shared secret,
     * stores it against the device ID, and returns the server's public key.
     *
     * @param deviceId        Unique hardware device identifier
     * @param clientPublicKey Base64 encoded public key from the ESP32 (X.509 format expected)
     * @return                Base64 encoded server public key to return to ESP32
     */
    public String performKeyExchange(String deviceId, String clientPublicKey) throws Exception {
        
        // 1. Generate Server Ephemeral Key Pair (secp256r1)
        KeyPairGenerator kpg = KeyPairGenerator.getInstance(EC_ALGORITHM);
        // Using default EC parameters which usually resolves to secp256r1 in standard Java providers
        kpg.initialize(256); 
        KeyPair serverKeyPair = kpg.generateKeyPair();

        // 2. Decode Client Public Key
        byte[] clientPubKeyBytes = Base64.getDecoder().decode(clientPublicKey);
        KeyFactory kf = KeyFactory.getInstance(EC_ALGORITHM);
        PublicKey clientKey = kf.generatePublic(new X509EncodedKeySpec(clientPubKeyBytes));

        // 3. Perform ECDH to get Shared Secret
        KeyAgreement ka = KeyAgreement.getInstance(KEY_AGREEMENT_ALGORITHM);
        ka.init(serverKeyPair.getPrivate());
        ka.doPhase(clientKey, true);
        byte[] sharedSecret = ka.generateSecret();

        // 4. Store Shared Secret
        deviceSharedSecrets.put(deviceId, sharedSecret);

        // 5. Return Server Public Key in Base64
        return Base64.getEncoder().encodeToString(serverKeyPair.getPublic().getEncoded());
    }

    /**
     * Retrieves the stored shared secret for a given device.
     */
    public byte[] getSharedSecret(String deviceId) {
        byte[] secret = deviceSharedSecrets.get(deviceId);
        if (secret == null) {
            throw new RuntimeException("No shared secret found. Key exchange required for device: " + deviceId);
        }
        return secret;
    }
}
