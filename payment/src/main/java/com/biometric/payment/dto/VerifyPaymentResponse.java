package com.biometric.payment.dto;

import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
public class VerifyPaymentResponse {
    private String message;
    private Double walletBalance;
}
