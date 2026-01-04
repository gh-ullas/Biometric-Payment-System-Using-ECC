package com.biometric.payment.controller;

import com.biometric.payment.model.Merchant;
import com.biometric.payment.service.MerchantService;
import org.springframework.web.bind.annotation.*;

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
    public Merchant getMerchant(@PathVariable String id) {
        return merchantService.getMerchantById(id);
    }
}
