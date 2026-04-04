package com.biometric.payment.repository;

import com.biometric.payment.model.DeviceTask;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;
import java.util.Optional;

public interface DeviceTaskRepository extends MongoRepository<DeviceTask, String> {

    Optional<DeviceTask> findFirstByDeviceIdAndStatusOrderByCreatedAtDesc(String deviceId, String status);

    List<DeviceTask> findByStatusAndExpiresAtBefore(String status, java.time.Instant now);
}
