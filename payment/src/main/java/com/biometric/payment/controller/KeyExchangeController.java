package com.biometric.payment.controller;

import com.biometric.payment.dto.KeyExchangeRequest;
import com.biometric.payment.dto.KeyExchangeResponse;
import com.biometric.payment.service.KeyExchangeService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import jakarta.validation.Valid;

import java.util.Map;

@RestController
@CrossOrigin(origins = "*")
public class KeyExchangeController {

    private final KeyExchangeService keyExchangeService;

    public KeyExchangeController(KeyExchangeService keyExchangeService) {
        this.keyExchangeService = keyExchangeService;
    }

    // TASK 3: HANDSHAKE API
    @PostMapping("/api/keys/exchange")
    public ResponseEntity<?> exchangeKeys(@Valid @RequestBody KeyExchangeRequest request) {
        try {
            String serverPublicKey = keyExchangeService.performKeyExchange(
                    request.getDeviceId(),
                    request.getPublicKey()
            );

            return ResponseEntity.ok(new KeyExchangeResponse(serverPublicKey));

        } catch (Exception e) {
            return ResponseEntity.badRequest().body(
                    Map.of("error", "Key exchange failed: " + e.getMessage())
            );
        }
    }
}
