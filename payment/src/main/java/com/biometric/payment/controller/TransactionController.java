package com.biometric.payment.controller;

import com.biometric.payment.model.Transaction;
import com.biometric.payment.service.TransactionService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@CrossOrigin(origins = "*")
public class TransactionController {

    private final TransactionService transactionService;

    public TransactionController(TransactionService transactionService) {
        this.transactionService = transactionService;
    }

    // TASK 1: USER TRANSACTION API
    @GetMapping("/api/transactions/user/{userId}")
    public ResponseEntity<List<Transaction>> getUserTransactions(@PathVariable String userId) {
        System.out.println("DEBUG: Fetching transactions for user " + userId);
        List<Transaction> tx = transactionService.getUserTransactions(userId);
        System.out.println("DEBUG: Found " + tx.size() + " transactions.");
        return ResponseEntity.ok(tx);
    }

    // TASK 2: MERCHANT TRANSACTION API
    @GetMapping("/api/transactions/merchant/{merchantId}")
    public ResponseEntity<List<Transaction>> getMerchantTransactions(@PathVariable String merchantId) {
        return ResponseEntity.ok(transactionService.getMerchantTransactions(merchantId));
    }
}
