package com.biometric.payment.repository;

import com.biometric.payment.model.Merchant;
import org.springframework.data.mongodb.repository.MongoRepository;
import java.util.Optional;

public interface MerchantRepository extends MongoRepository<Merchant, String> {
    Optional<Merchant> findByPhone(String phone);
}
