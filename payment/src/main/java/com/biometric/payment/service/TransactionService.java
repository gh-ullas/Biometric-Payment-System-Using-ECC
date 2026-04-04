package com.biometric.payment.service;

import com.biometric.payment.model.Transaction;
import com.biometric.payment.repository.TransactionRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class TransactionService {

    private final TransactionRepository transactionRepository;

    public TransactionService(TransactionRepository transactionRepository) {
        this.transactionRepository = transactionRepository;
    }

    public List<Transaction> getUserTransactions(String userId) {
        return transactionRepository.findByUserIdOrderByTimestampDesc(userId);
    }

    public List<Transaction> getMerchantTransactions(String merchantId) {
        return transactionRepository.findByMerchantIdOrderByTimestampDesc(merchantId);
    }

    public List<Transaction> getAllTransactions() {
        return transactionRepository.findAllByOrderByTimestampDesc();
    }
}
