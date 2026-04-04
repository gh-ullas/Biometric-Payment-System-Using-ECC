package com.biometric.payment.controller;

import com.biometric.payment.dto.FingerprintLinkRequest;
import com.biometric.payment.model.User;
import com.biometric.payment.dto.UpdateProfileRequest;
import com.biometric.payment.dto.ChangePasswordRequest;
import com.biometric.payment.service.UserService;
import org.springframework.web.bind.annotation.*;
import org.springframework.http.ResponseEntity;
import java.util.Map;
import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/users")
public class UserController {

    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    @PostMapping
    public User createUser(@RequestParam String name) {
        return userService.createUser(name);
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getUser(@PathVariable String id) {
        User user = userService.getUserById(id)
                .orElseThrow(() -> new RuntimeException("User not found"));
        return ResponseEntity.ok(Map.of("user", user));
    }

    @PostMapping("/{id}/add-money")
    public User addMoney(
            @PathVariable String id,
            @RequestParam Double amount
    ) {
        return userService.addMoneyToWallet(id, amount);
    }

    @PostMapping("/link-fingerprint")
    public User linkFingerprint(@Valid @RequestBody FingerprintLinkRequest request) {
        return userService.linkFingerprint(
                request.getUserId(),
                request.getFingerprintTemplateId()
        );
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> updateProfile(@PathVariable String id, @Valid @RequestBody UpdateProfileRequest request) {
        User updated = userService.updateProfile(id, request.getName(), request.getPhone(), request.getEmail());
        return ResponseEntity.ok(Map.of("message", "Profile updated", "user", updated));
    }

    @PutMapping("/{id}/password")
    public ResponseEntity<?> changePassword(@PathVariable String id, @Valid @RequestBody ChangePasswordRequest request) {
        userService.changePassword(id, request.getCurrentPassword(), request.getNewPassword());
        return ResponseEntity.ok(Map.of("message", "Password updated successfully"));
    }
}
