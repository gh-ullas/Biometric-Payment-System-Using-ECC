package com.biometric.payment.model;

import lombok.Data;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;

@Data
@Document(collection = "transactions")
public class Transaction {

    @Id
    private String id;

    private String userId;

    private String merchantId;

    private Double amount;

    private Instant timestamp;

    private String status;

    private String type; // DEPOSIT, WITHDRAW, PAYMENT
}
