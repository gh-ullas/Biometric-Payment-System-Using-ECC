package com.biometric.payment.dto;

import lombok.Data;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

@Data
public class WithdrawActionRequest {
    @NotBlank(message = "Status cannot be empty")
    @Pattern(regexp = "^(APPROVED|REJECTED)$", message = "Status must be APPROVED or REJECTED")
    private String status;  // APPROVED or REJECTED
}
