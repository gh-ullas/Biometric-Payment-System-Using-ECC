package com.biometric.payment.model;

import lombok.Data;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;

@Data
@Document(collection = "device_tasks")
public class DeviceTask {

    @Id
    private String id;

    private String deviceId;

    private String type;        // ENROLL or PAYMENT

    private String status;      // PENDING, IN_PROGRESS, COMPLETED, FAILED

    private String phone;

    private String merchantId;

    private Double amount;

    private Integer templateId;

    private Instant createdAt;

    private Instant expiresAt;
}
