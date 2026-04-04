package com.biometric.payment.repository;

import com.biometric.payment.model.WithdrawRequest;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

public interface WithdrawRepository extends MongoRepository<WithdrawRequest, String> {

    List<WithdrawRequest> findByStatus(String status);

    List<WithdrawRequest> findByAccountIdAndAccountType(String accountId, String accountType);
}
