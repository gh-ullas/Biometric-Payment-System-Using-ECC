package com.biometric.payment.dto;

import lombok.Data;

@Data
public class FingerprintLinkRequest {
    private String userId;
    private Integer fingerprintTemplateId;
}
