package com.biometric.payment.controller;


import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/fingerprint")
public class FingerprintReceiverController {

    @PostMapping("/receive")
    public String receiveFingerprint(@RequestBody Map<String, Object> payload) {

        System.out.println("📥 Fingerprint data received from ESP32:");
        System.out.println(payload);

        return "Fingerprint data received successfully";
    }
}

