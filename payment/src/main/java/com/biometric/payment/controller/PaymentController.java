package com.biometric.payment.controller;

import com.biometric.payment.model.Transaction;
import com.biometric.payment.service.PaymentService;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/payments")
public class PaymentController {

    private final PaymentService paymentService;

    public PaymentController(PaymentService paymentService) {
        this.paymentService = paymentService;
    }

    @PostMapping
    public Transaction pay(
            @RequestParam String userId,
            @RequestParam String merchantId,
            @RequestParam Double amount
    ) {
        return paymentService.processPayment(userId, merchantId, amount);
    }
}
