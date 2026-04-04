package com.biometric.payment.dto;

import lombok.Data;
import jakarta.validation.constraints.NotBlank;

@Data
public class SecurePaymentRequest {
    @NotBlank(message = "Device ID is required")
    private String deviceId;

    @NotBlank(message = "IV is required")
    private String iv;          // Base64

    @NotBlank(message = "Ciphertext is required")
    private String ciphertext;  // Base64

    @NotBlank(message = "Tag is required")
    private String tag;         // Base64
}
