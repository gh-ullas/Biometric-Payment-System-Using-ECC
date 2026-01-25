package com.biometric.payment.dto;

import lombok.Data;

@Data
public class SecurePayload {
    private String iv;
    private String ciphertext;
    private String tag;
}

