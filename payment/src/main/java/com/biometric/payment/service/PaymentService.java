package com.biometric.payment.service;

import com.biometric.payment.model.Merchant;
import com.biometric.payment.model.Transaction;
import com.biometric.payment.model.User;
import com.biometric.payment.repository.TransactionRepository;
import com.biometric.payment.repository.UserRepository;
import org.springframework.stereotype.Service;

import java.time.Instant;

@Service
public class PaymentService {

    private final UserService userService;
    private final MerchantService merchantService;
    private final TransactionRepository transactionRepository;
    private final UserRepository userRepository;

    public PaymentService(
            UserService userService,
            MerchantService merchantService,
            TransactionRepository transactionRepository, UserRepository userRepository
    ) {
        this.userService = userService;
        this.merchantService = merchantService;
        this.transactionRepository = transactionRepository;
        this.userRepository = userRepository;
    }
    public Transaction processBiometricPayment(
            Integer templateId,
            String merchantId,
            Double amount
    ) {
        if (amount <= 0) {
            throw new RuntimeException("Invalid amount");
        }

        User user = userRepository.findByFingerprintTemplateId(templateId)
                .orElseThrow(() -> new RuntimeException("User not found for fingerprint"));

        Merchant merchant = merchantService.getMerchantById(merchantId);

        if (user.getWalletBalance() < amount) {
            throw new RuntimeException("Insufficient balance");
        }

        // Deduct user balance
        user.setWalletBalance(user.getWalletBalance() - amount);

        // Credit merchant
        merchant.setWalletBalance(merchant.getWalletBalance() + amount);

        userRepository.save(user);
        merchantService.save(merchant);

        Transaction transaction = new Transaction();
        transaction.setUserId(user.getId());
        transaction.setMerchantId(merchantId);
        transaction.setAmount(amount);
        transaction.setTimestamp(Instant.now());
        transaction.setStatus("SUCCESS");

        return transactionRepository.save(transaction);
    }

    public Transaction processPayment(String userId, String merchantId, Double amount) {

        if (amount <= 0) {
            throw new RuntimeException("Amount must be positive");
        }

        User user = userService.getUserById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        Merchant merchant = merchantService.getMerchantById(merchantId);

        if (user.getWalletBalance() < amount) {
            throw new RuntimeException("Insufficient balance");
        }

        // Deduct from user
        user.setWalletBalance(user.getWalletBalance() - amount);

        // Credit merchant
        merchant.setWalletBalance(merchant.getWalletBalance() + amount);

        // Save updated balances
        userService.addMoneyToWallet(user.getId(), 0.0); // force save
        merchantService.save(merchant);

        // Save transaction
        Transaction transaction = new Transaction();
        transaction.setUserId(userId);
        transaction.setMerchantId(merchantId);
        transaction.setAmount(amount);
        transaction.setTimestamp(Instant.now());
        transaction.setStatus("SUCCESS");

        return transactionRepository.save(transaction);
    }
}
