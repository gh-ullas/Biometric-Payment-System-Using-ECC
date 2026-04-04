package com.biometric.payment.model;

import lombok.Data;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;

@Data
@Document(collection = "withdraw_requests")
public class WithdrawRequest {

    @Id
    private String id;

    private String accountId;       // userId or merchantId

    private String accountType;     // USER or MERCHANT

    private Double amount;

    private String status;          // PENDING, APPROVED, REJECTED

    private Instant createdAt;
}
