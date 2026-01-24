package com.biometric.payment.controller;

import com.biometric.payment.dto.BiometricPaymentRequest;
import com.biometric.payment.model.Transaction;
import com.biometric.payment.service.PaymentService;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/biometric-payments")
public class BiometricPaymentController {

    private final PaymentService paymentService;

    public BiometricPaymentController(PaymentService paymentService) {
        this.paymentService = paymentService;
    }

    @PostMapping
    public Transaction pay(@RequestBody BiometricPaymentRequest request) {
        return paymentService.processBiometricPayment(
                request.getTemplateId(),
                request.getMerchantId(),
                request.getAmount()
        );
    }
}
