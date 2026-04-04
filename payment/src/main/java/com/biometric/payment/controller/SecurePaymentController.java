package com.biometric.payment.controller;

import com.biometric.payment.dto.SecurePaymentRequest;
import com.biometric.payment.service.PaymentService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import jakarta.validation.Valid;

import java.util.Map;

@RestController
@RequestMapping("/api/payment")
@CrossOrigin(origins = "*")
public class SecurePaymentController {

    private final PaymentService paymentService;

    public SecurePaymentController(PaymentService paymentService) {
        this.paymentService = paymentService;
    }

    // TASK 4: SECURE PAYMENT API
    @PostMapping("/biometric-secure")
    public ResponseEntity<?> processSecureBiometricPayment(@Valid @RequestBody SecurePaymentRequest request) {
        try {
            paymentService.processSecureBiometricPayment(
                    request.getDeviceId(),
                    request.getIv(),
                    request.getCiphertext(),
                    request.getTag()
            );

            return ResponseEntity.ok(Map.of("message", "Payment successful"));

        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.badRequest().body(
                    Map.of("error", e.getMessage())
            );
        }
    }
}
