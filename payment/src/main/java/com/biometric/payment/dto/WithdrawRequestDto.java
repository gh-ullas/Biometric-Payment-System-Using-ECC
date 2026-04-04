package com.biometric.payment.dto;

import lombok.Data;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Pattern;

@Data
public class WithdrawRequestDto {
    @NotBlank(message = "Account ID cannot be empty")
    private String accountId;

    @NotBlank(message = "Account Type cannot be empty")
    @Pattern(regexp = "^(USER|MERCHANT)$", message = "Account Type must be USER or MERCHANT")
    private String accountType;  // USER or MERCHANT

    @NotNull(message = "Amount is required")
    @Min(value = 1, message = "Amount must be at least 1")
    @Max(value = 5000, message = "Amount cannot exceed 5000")
    private Double amount;
}
