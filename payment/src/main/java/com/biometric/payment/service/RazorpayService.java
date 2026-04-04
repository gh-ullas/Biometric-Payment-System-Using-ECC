package com.biometric.payment.service;

import com.biometric.payment.dto.CreateOrderRequest;
import com.biometric.payment.dto.CreateOrderResponse;
import com.biometric.payment.dto.VerifyPaymentRequest;
import com.biometric.payment.dto.VerifyPaymentResponse;
import com.biometric.payment.model.Transaction;
import com.biometric.payment.model.User;
import com.biometric.payment.repository.TransactionRepository;
import com.biometric.payment.security.SignatureUtil;
import com.razorpay.Order;
import com.razorpay.RazorpayClient;
import com.razorpay.RazorpayException;
import org.json.JSONObject;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.time.Instant;

@Service
public class RazorpayService {

    private final RazorpayClient razorpayClient;
    private final UserService userService;
    private final TransactionRepository transactionRepository;
    private final String razorpaySecret;

    public RazorpayService(
            @Value("${razorpay.key}") String razorpayKey,
            @Value("${razorpay.secret}") String razorpaySecret,
            UserService userService,
            TransactionRepository transactionRepository
    ) throws RazorpayException {
        this.razorpayClient = new RazorpayClient(razorpayKey, razorpaySecret);
        this.razorpaySecret = razorpaySecret;
        this.userService = userService;
        this.transactionRepository = transactionRepository;
    }

    public CreateOrderResponse createOrder(CreateOrderRequest request) {

        // 1. Validate userId exists
        userService.getUserById(request.getUserId())
                .orElseThrow(() -> new RuntimeException("User not found: " + request.getUserId()));

        // 2. Validate amount
        double amount = request.getAmount();
        if (amount < 1) {
            throw new RuntimeException("Amount must be at least ₹1");
        }
        if (amount > 5000) {
            throw new RuntimeException("Amount cannot exceed ₹5000 (microtransaction cap)");
        }

        // 3. Create Razorpay order
        try {
            JSONObject orderRequest = new JSONObject();
            orderRequest.put("amount", (int) (amount * 100)); // Convert to paise
            orderRequest.put("currency", "INR");
            orderRequest.put("receipt", "wallet_topup_" + request.getUserId());

            Order order = razorpayClient.orders.create(orderRequest);

            return new CreateOrderResponse(
                    order.get("id"),
                    amount,
                    "INR"
            );

        } catch (RazorpayException e) {
            throw new RuntimeException("Failed to create Razorpay order: " + e.getMessage());
        }
    }

    public VerifyPaymentResponse verifyPayment(VerifyPaymentRequest request) {

        // 1. Validate userId exists
        userService.getUserById(request.getUserId())
                .orElseThrow(() -> new RuntimeException("User not found: " + request.getUserId()));

        // 2. Validate amount
        double amount = request.getAmount();
        if (amount < 1) {
            throw new RuntimeException("Amount must be at least ₹1");
        }
        if (amount > 5000) {
            throw new RuntimeException("Amount cannot exceed ₹5000 (microtransaction cap)");
        }

        // 3. Verify Razorpay signature using HMAC-SHA256 (NEVER trust frontend directly)
        boolean isValid = SignatureUtil.verifyRazorpaySignature(
                request.getRazorpayOrderId(),
                request.getRazorpayPaymentId(),
                request.getRazorpaySignature(),
                razorpaySecret
        );

        if (!isValid) {
            throw new RuntimeException("Invalid payment signature — possible tampering detected");
        }

        // 4. Credit user wallet and get updated user
        User updatedUser = userService.addMoneyToWallet(request.getUserId(), amount);

        // 5. Record DEPOSIT transaction
        Transaction transaction = new Transaction();
        transaction.setUserId(request.getUserId());
        transaction.setMerchantId(null); // No merchant for wallet top-up
        transaction.setAmount(amount);
        transaction.setTimestamp(Instant.now());
        transaction.setStatus("SUCCESS");
        transaction.setType("DEPOSIT");
        transactionRepository.save(transaction);

        // 6. Return response with updated balance
        return new VerifyPaymentResponse(
                "Payment verified and wallet updated",
                updatedUser.getWalletBalance()
        );
    }
}
