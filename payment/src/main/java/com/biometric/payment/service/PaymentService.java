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
    private final KeyExchangeService keyExchangeService;

    public PaymentService(
            UserService userService,
            MerchantService merchantService,
            TransactionRepository transactionRepository,
            UserRepository userRepository,
            KeyExchangeService keyExchangeService
    ) {
        this.userService = userService;
        this.merchantService = merchantService;
        this.transactionRepository = transactionRepository;
        this.userRepository = userRepository;
        this.keyExchangeService = keyExchangeService;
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
        transaction.setType("PAYMENT");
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
        userService.save(user);
        merchantService.save(merchant);

        // Save transaction
        Transaction transaction = new Transaction();
        transaction.setUserId(userId);
        transaction.setMerchantId(merchantId);
        transaction.setAmount(amount);
        transaction.setTimestamp(Instant.now());
        transaction.setType("PAYMENT");
        transaction.setStatus("SUCCESS");

        return transactionRepository.save(transaction);
    }

    public Transaction processSecureBiometricPayment(
            String deviceId,
            String base64Iv,
            String base64Ciphertext,
            String base64Tag
    ) throws Exception {

        // 1. Get shared secret using deviceId
        byte[] sharedSecret = keyExchangeService.getSharedSecret(deviceId);

        // 2. Derive AES key via SHA-256
        java.security.MessageDigest md = java.security.MessageDigest.getInstance("SHA-256");
        byte[] aesKey = md.digest(sharedSecret);

        // 3. Decrypt payload
        String decryptedJson = com.biometric.payment.security.AESUtil.decrypt(
                base64Ciphertext, base64Iv, base64Tag, aesKey
        );

        // Parse JSON payload using org.json
        org.json.JSONObject root = new org.json.JSONObject(decryptedJson);
        Integer templateId = root.getInt("templateId");
        String merchantId = root.getString("merchantId");
        double amount = root.getDouble("amount");

        // 4. Validate
        if (amount <= 0 || amount > 5000) {
            throw new RuntimeException("Invalid amount. Must be between ₹1 and ₹5000.");
        }

        User user = userRepository.findByFingerprintTemplateId(templateId)
                .orElseThrow(() -> new RuntimeException("User not found for fingerprint"));

        Merchant merchant = merchantService.getMerchantById(merchantId);

        if (user.getWalletBalance() < amount) {
            throw new RuntimeException("Insufficient wallet balance");
        }

        // 5. Perform payment
        user.setWalletBalance(user.getWalletBalance() - amount);
        merchant.setWalletBalance(merchant.getWalletBalance() + amount);

        userRepository.save(user);
        merchantService.save(merchant);

        // 6. Save transaction
        Transaction transaction = new Transaction();
        transaction.setUserId(user.getId());
        transaction.setMerchantId(merchantId);
        transaction.setAmount(amount);
        transaction.setTimestamp(Instant.now());
        transaction.setType("PAYMENT");
        transaction.setStatus("SUCCESS");

        return transactionRepository.save(transaction);
    }
}
