package com.biometric.payment.dto;

import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
public class KeyExchangeResponse {
    private String serverPublicKey;
}
