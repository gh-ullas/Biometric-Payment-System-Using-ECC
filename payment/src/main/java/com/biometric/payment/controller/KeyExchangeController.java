package com.biometric.payment.controller;

import com.biometric.payment.security.ECCUtil;
import org.springframework.web.bind.annotation.*;

import java.security.KeyPair;
import java.util.Map;

@RestController
@RequestMapping("/api/keys")
public class KeyExchangeController {

    private static KeyPair keyPair;

    static {
        try {
            keyPair = ECCUtil.generateKeyPair();
        } catch (Exception e) {
            throw new RuntimeException(e);
        }
    }

    @GetMapping("/public")
    public Map<String, String> getPublicKey() {
        return Map.of(
                "publicKey",
                ECCUtil.encodePublicKey(keyPair.getPublic())
        );
    }

    public static KeyPair getKeyPair() {
        return keyPair;
    }
}
