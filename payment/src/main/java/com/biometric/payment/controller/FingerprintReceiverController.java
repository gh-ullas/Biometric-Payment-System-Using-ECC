package com.biometric.payment.controller;


import lombok.extern.slf4j.Slf4j;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/fingerprint")
@Slf4j
public class FingerprintReceiverController {

    @PostMapping("/receive")
    public String receiveFingerprint(@RequestBody Map<String, Object> payload) {
        log.info("📥 Fingerprint data received from ESP32: {}", payload);
        return "Fingerprint data received successfully";
    }
}

