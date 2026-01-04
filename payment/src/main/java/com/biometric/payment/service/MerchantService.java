package com.biometric.payment.service;

import com.biometric.payment.model.Merchant;
import com.biometric.payment.repository.MerchantRepository;
import org.springframework.stereotype.Service;

@Service
public class MerchantService {

    private final MerchantRepository merchantRepository;

    public MerchantService(MerchantRepository merchantRepository) {
        this.merchantRepository = merchantRepository;
    }

    public Merchant createMerchant(String name) {
        Merchant merchant = new Merchant();
        merchant.setName(name);
        merchant.setWalletBalance(0.0);
        return merchantRepository.save(merchant);
    }

    public Merchant getMerchantById(String merchantId) {
        return merchantRepository.findById(merchantId)
                .orElseThrow(() -> new RuntimeException("Merchant not found"));
    }

    public Merchant save(Merchant merchant) {
        return merchantRepository.save(merchant);
    }
}
