package com.biometric.payment.service;

import com.biometric.payment.model.Merchant;
import com.biometric.payment.repository.MerchantRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.Optional;

@Service
public class MerchantService {

    private final MerchantRepository merchantRepository;
    private final PasswordEncoder passwordEncoder;

    public MerchantService(MerchantRepository merchantRepository, PasswordEncoder passwordEncoder) {
        this.merchantRepository = merchantRepository;
        this.passwordEncoder = passwordEncoder;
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

    public List<Merchant> getAllMerchants() {
        return merchantRepository.findAll();
    }

    public void deleteMerchant(String merchantId) {
        merchantRepository.deleteById(merchantId);
    }

    public Merchant updateProfile(String merchantId, String name, String phone, String email) {
        Merchant merchant = merchantRepository.findById(merchantId)
                .orElseThrow(() -> new RuntimeException("Merchant not found"));
        merchant.setName(name);
        merchant.setPhone(phone);
        merchant.setEmail(email);
        return merchantRepository.save(merchant);
    }

    public void changePassword(String merchantId, String oldPassword, String newPassword) {
        Merchant merchant = merchantRepository.findById(merchantId)
                .orElseThrow(() -> new RuntimeException("Merchant not found"));
        
        if (!passwordEncoder.matches(oldPassword, merchant.getPassword())) {
            throw new RuntimeException("Incorrect current password");
        }
        merchant.setPassword(passwordEncoder.encode(newPassword));
        merchantRepository.save(merchant);
    }
}
