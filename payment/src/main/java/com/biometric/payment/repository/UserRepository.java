package com.biometric.payment.repository;

import com.biometric.payment.model.User;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.Optional;

public interface UserRepository extends MongoRepository<User, String> {

    Optional<User> findByFingerprintTemplateId(Integer fingerprintTemplateId);

    Optional<User> findByPhone(String phone);
}
