package com.biometric.payment.controller;
import jakarta.validation.Valid;

import com.biometric.payment.model.Merchant;
import com.biometric.payment.service.MerchantService;
import com.biometric.payment.dto.UpdateProfileRequest;
import com.biometric.payment.dto.ChangePasswordRequest;
import org.springframework.web.bind.annotation.*;
import org.springframework.http.ResponseEntity;
import java.util.Map;

@RestController
@RequestMapping("/api/merchants")
public class MerchantController {

    private final MerchantService merchantService;

    public MerchantController(MerchantService merchantService) {
        this.merchantService = merchantService;
    }

    @PostMapping
    public Merchant createMerchant(@RequestParam String name) {
        return merchantService.createMerchant(name);
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getMerchant(@PathVariable String id) {
        Merchant merchant = merchantService.getMerchantById(id);
        return ResponseEntity.ok(Map.of("merchant", merchant));
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> updateProfile(@PathVariable String id, @Valid @RequestBody UpdateProfileRequest request) {
        Merchant updated = merchantService.updateProfile(id, request.getName(), request.getPhone(), request.getEmail());
        return ResponseEntity.ok(Map.of("message", "Profile updated", "merchant", updated));
    }

    @PutMapping("/{id}/password")
    public ResponseEntity<?> changePassword(@PathVariable String id, @Valid @RequestBody ChangePasswordRequest request) {
        merchantService.changePassword(id, request.getCurrentPassword(), request.getNewPassword());
        return ResponseEntity.ok(Map.of("message", "Password updated successfully"));
    }
}
