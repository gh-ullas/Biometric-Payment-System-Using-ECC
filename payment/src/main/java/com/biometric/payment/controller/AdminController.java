package com.biometric.payment.controller;

import com.biometric.payment.model.User;
import com.biometric.payment.service.MerchantService;
import com.biometric.payment.service.TransactionService;
import com.biometric.payment.service.UserService;
import org.springframework.web.bind.annotation.*;
import org.springframework.http.ResponseEntity;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    private final UserService userService;
    private final MerchantService merchantService;
    private final TransactionService transactionService;

    public AdminController(UserService userService, MerchantService merchantService, TransactionService transactionService) {
        this.userService = userService;
        this.merchantService = merchantService;
        this.transactionService = transactionService;
    }

    @GetMapping("/users")
    public ResponseEntity<?> getAllUsers() {
        // Filter out ADMIN users — only return USER role
        List<User> users = userService.getAllUsers().stream()
                .filter(u -> !"ADMIN".equals(u.getRole()))
                .collect(Collectors.toList());
        return ResponseEntity.ok(Map.of("users", users));
    }

    @DeleteMapping("/users/{id}")
    public ResponseEntity<?> deleteUser(@PathVariable String id) {
        userService.deleteUser(id);
        return ResponseEntity.ok(Map.of("message", "User removed successfully."));
    }

    @GetMapping("/merchants")
    public ResponseEntity<?> getAllMerchants() {
        return ResponseEntity.ok(Map.of("merchants", merchantService.getAllMerchants()));
    }

    @DeleteMapping("/merchants/{id}")
    public ResponseEntity<?> deleteMerchant(@PathVariable String id) {
        merchantService.deleteMerchant(id);
        return ResponseEntity.ok(Map.of("message", "Merchant removed successfully."));
    }

    @GetMapping("/transactions")
    public ResponseEntity<?> getAllTransactions() {
        return ResponseEntity.ok(transactionService.getAllTransactions());
    }
}
