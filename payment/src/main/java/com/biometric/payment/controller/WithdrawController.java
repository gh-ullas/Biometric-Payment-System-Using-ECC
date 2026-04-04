package com.biometric.payment.controller;

import com.biometric.payment.dto.WithdrawActionRequest;
import com.biometric.payment.dto.WithdrawRequestDto;
import com.biometric.payment.model.WithdrawRequest;
import com.biometric.payment.service.WithdrawService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import jakarta.validation.Valid;

import java.util.List;
import java.util.Map;

@RestController
@CrossOrigin(origins = "*")
public class WithdrawController {

    private final WithdrawService withdrawService;

    public WithdrawController(WithdrawService withdrawService) {
        this.withdrawService = withdrawService;
    }

    // ──────────────────────────────────────────────
    // User / Merchant: Submit withdraw request
    // ──────────────────────────────────────────────

    @PostMapping("/api/withdraw/request")
    public ResponseEntity<?> createWithdrawRequest(@Valid @RequestBody WithdrawRequestDto request) {
        try {
            WithdrawRequest saved = withdrawService.createRequest(request);
            return ResponseEntity.ok(Map.of(
                    "message", "Withdraw request submitted",
                    "requestId", saved.getId(),
                    "status", saved.getStatus()
            ));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(
                    Map.of("error", e.getMessage())
            );
        }
    }

    // ──────────────────────────────────────────────
    // Admin: Get all pending withdraw requests
    // ──────────────────────────────────────────────

    @GetMapping("/api/admin/withdraw-requests")
    public ResponseEntity<?> getPendingRequests() {
        List<WithdrawRequest> pending = withdrawService.getPendingRequests();
        return ResponseEntity.ok(pending);
    }

    // ──────────────────────────────────────────────
    // Admin: Approve or reject a withdraw request
    // ──────────────────────────────────────────────

    @PutMapping("/api/admin/withdraw/{id}")
    public ResponseEntity<?> processWithdraw(
            @PathVariable String id,
            @Valid @RequestBody WithdrawActionRequest action
    ) {
        try {
            WithdrawRequest processed = withdrawService.processRequest(id, action.getStatus());
            return ResponseEntity.ok(Map.of(
                    "message", "Withdraw request " + processed.getStatus().toLowerCase(),
                    "request", processed
            ));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(
                    Map.of("error", e.getMessage())
            );
        }
    }
}
