package com.biometric.payment.dto;

import lombok.Data;
import jakarta.validation.constraints.NotBlank;

@Data
public class KeyExchangeRequest {
    @NotBlank(message = "Device ID is required")
    private String deviceId;

    @NotBlank(message = "Public Key is required")
    private String publicKey;
}
