package com.biometric.payment.service;

import com.biometric.payment.dto.WithdrawRequestDto;
import com.biometric.payment.model.Merchant;
import com.biometric.payment.model.Transaction;
import com.biometric.payment.model.User;
import com.biometric.payment.model.WithdrawRequest;
import com.biometric.payment.repository.TransactionRepository;
import com.biometric.payment.repository.WithdrawRepository;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.List;

@Service
public class WithdrawService {

    private final WithdrawRepository withdrawRepository;
    private final UserService userService;
    private final MerchantService merchantService;
    private final TransactionRepository transactionRepository;

    public WithdrawService(
            WithdrawRepository withdrawRepository,
            UserService userService,
            MerchantService merchantService,
            TransactionRepository transactionRepository
    ) {
        this.withdrawRepository = withdrawRepository;
        this.userService = userService;
        this.merchantService = merchantService;
        this.transactionRepository = transactionRepository;
    }

    // ──────────────────────────────────────────────
    // STEP 1: Create withdraw request (DO NOT deduct)
    // ──────────────────────────────────────────────

    public WithdrawRequest createRequest(WithdrawRequestDto dto) {

        // 1. Validate amount
        double amount = dto.getAmount();
        if (amount < 1) {
            throw new RuntimeException("Amount must be at least ₹1");
        }
        if (amount > 5000) {
            throw new RuntimeException("Amount cannot exceed ₹5000");
        }

        // 2. Validate account exists and has sufficient balance
        double currentBalance = getAccountBalance(dto.getAccountId(), dto.getAccountType());
        if (currentBalance < amount) {
            throw new RuntimeException("Insufficient wallet balance. Current: ₹" + currentBalance);
        }

        // 3. Save as PENDING — DO NOT deduct money yet
        WithdrawRequest request = new WithdrawRequest();
        request.setAccountId(dto.getAccountId());
        request.setAccountType(dto.getAccountType().toUpperCase());
        request.setAmount(amount);
        request.setStatus("PENDING");
        request.setCreatedAt(Instant.now());

        return withdrawRepository.save(request);
    }

    // ──────────────────────────────────────────────
    // STEP 2: Get all pending requests (for admin)
    // ──────────────────────────────────────────────

    public List<WithdrawRequest> getPendingRequests() {
        return withdrawRepository.findByStatus("PENDING");
    }

    public List<WithdrawRequest> getAllRequests() {
        return withdrawRepository.findAll();
    }

    // ──────────────────────────────────────────────
    // STEP 3: Admin approve or reject
    // ──────────────────────────────────────────────

    public WithdrawRequest processRequest(String requestId, String status) {

        // 1. Validate status value
        if (!"APPROVED".equalsIgnoreCase(status) && !"REJECTED".equalsIgnoreCase(status)) {
            throw new RuntimeException("Status must be APPROVED or REJECTED");
        }

        // 2. Find the request
        WithdrawRequest request = withdrawRepository.findById(requestId)
                .orElseThrow(() -> new RuntimeException("Withdraw request not found: " + requestId));

        // 3. Must be PENDING to process
        if (!"PENDING".equals(request.getStatus())) {
            throw new RuntimeException("Request already processed with status: " + request.getStatus());
        }

        String upperStatus = status.toUpperCase();

        if ("APPROVED".equals(upperStatus)) {
            // Re-check balance at approval time (could have changed since request)
            double currentBalance = getAccountBalance(request.getAccountId(), request.getAccountType());
            if (currentBalance < request.getAmount()) {
                throw new RuntimeException("Insufficient balance at approval time. Current: ₹" + currentBalance);
            }

            // Deduct from wallet NOW
            deductFromWallet(request.getAccountId(), request.getAccountType(), request.getAmount());

            // Record WITHDRAW transaction
            Transaction transaction = new Transaction();
            transaction.setUserId(
                    "USER".equals(request.getAccountType()) ? request.getAccountId() : null
            );
            transaction.setMerchantId(
                    "MERCHANT".equals(request.getAccountType()) ? request.getAccountId() : null
            );
            transaction.setAmount(request.getAmount());
            transaction.setTimestamp(Instant.now());
            transaction.setStatus("SUCCESS");
            transaction.setType("WITHDRAW");
            transactionRepository.save(transaction);
        }

        // 4. Update request status
        request.setStatus(upperStatus);
        return withdrawRepository.save(request);
    }

    // ──────────────────────────────────────────────
    // Helper: Get wallet balance by account type
    // ──────────────────────────────────────────────

    private double getAccountBalance(String accountId, String accountType) {
        if ("USER".equalsIgnoreCase(accountType)) {
            User user = userService.getUserById(accountId)
                    .orElseThrow(() -> new RuntimeException("User not found: " + accountId));
            return user.getWalletBalance();
        } else if ("MERCHANT".equalsIgnoreCase(accountType)) {
            Merchant merchant = merchantService.getMerchantById(accountId);
            return merchant.getWalletBalance();
        } else {
            throw new RuntimeException("Invalid account type: " + accountType + ". Must be USER or MERCHANT");
        }
    }

    // ──────────────────────────────────────────────
    // Helper: Deduct from wallet by account type
    // ──────────────────────────────────────────────

    private void deductFromWallet(String accountId, String accountType, double amount) {
        if ("USER".equalsIgnoreCase(accountType)) {
            User user = userService.getUserById(accountId)
                    .orElseThrow(() -> new RuntimeException("User not found: " + accountId));
            user.setWalletBalance(user.getWalletBalance() - amount);
            userService.save(user);
        } else {
            Merchant merchant = merchantService.getMerchantById(accountId);
            merchant.setWalletBalance(merchant.getWalletBalance() - amount);
            merchantService.save(merchant);
        }
    }
}
