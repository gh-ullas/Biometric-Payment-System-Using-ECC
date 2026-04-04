package com.biometric.payment.dto;

import lombok.Data;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

@Data
public class FingerprintLinkRequest {
    @NotBlank(message = "User ID is required")
    private String userId;

    @NotNull(message = "Fingerprint Template ID is required")
    private Integer fingerprintTemplateId;
}
