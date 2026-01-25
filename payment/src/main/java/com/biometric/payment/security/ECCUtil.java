package com.biometric.payment.security;

import javax.crypto.KeyAgreement;
import java.security.*;
import java.util.Base64;

public class ECCUtil {

    public static KeyPair generateKeyPair() throws Exception {
        KeyPairGenerator kpg = KeyPairGenerator.getInstance("EC");
        kpg.initialize(256);
        return kpg.generateKeyPair();
    }

    public static byte[] generateSharedSecret(
            PrivateKey privateKey,
            PublicKey publicKey
    ) throws Exception {

        KeyAgreement ka = KeyAgreement.getInstance("ECDH");
        ka.init(privateKey);
        ka.doPhase(publicKey, true);
        return ka.generateSecret();
    }

    public static String encodePublicKey(PublicKey publicKey) {
        return Base64.getEncoder().encodeToString(publicKey.getEncoded());
    }
}
