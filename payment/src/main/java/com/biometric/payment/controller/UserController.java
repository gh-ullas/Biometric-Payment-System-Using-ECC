package com.biometric.payment.controller;

import com.biometric.payment.dto.FingerprintLinkRequest;
import com.biometric.payment.model.User;
import com.biometric.payment.service.UserService;
import org.springframework.web.bind.annotation.*;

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
    public User getUser(@PathVariable String id) {
        return userService.getUserById(id)
                .orElseThrow(() -> new RuntimeException("User not found"));
    }

    @PostMapping("/{id}/add-money")
    public User addMoney(
            @PathVariable String id,
            @RequestParam Double amount
    ) {
        return userService.addMoneyToWallet(id, amount);
    }

    @PostMapping("/link-fingerprint")
    public User linkFingerprint(@RequestBody FingerprintLinkRequest request) {
        return userService.linkFingerprint(
                request.getUserId(),
                request.getFingerprintTemplateId()
        );
    }

}
