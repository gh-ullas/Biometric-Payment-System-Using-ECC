package com.biometric.payment.repository;

import com.biometric.payment.model.Transaction;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

public interface TransactionRepository extends MongoRepository<Transaction, String> {

    List<Transaction> findByUserIdOrderByTimestampDesc(String userId);

    List<Transaction> findByMerchantIdOrderByTimestampDesc(String merchantId);

    List<Transaction> findAllByOrderByTimestampDesc();
}
