package com.biometric.payment.dto;

import lombok.Data;

@Data
public class BiometricPaymentRequest {
    private Integer templateId;
    private String merchantId;
    private Double amount;
}
