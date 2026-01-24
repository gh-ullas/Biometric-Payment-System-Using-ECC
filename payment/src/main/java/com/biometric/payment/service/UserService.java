package com.biometric.payment.service;

import com.biometric.payment.model.User;
import com.biometric.payment.repository.UserRepository;
import org.springframework.stereotype.Service;

import java.util.Optional;

@Service
public class UserService {

    private final UserRepository userRepository;

    public UserService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    public User createUser(String name) {
        User user = new User();
        user.setName(name);
        user.setWalletBalance(0.0);
        user.setFingerprintTemplateId(null);

        return userRepository.save(user);
    }

    public Optional<User> getUserById(String userId) {
        return userRepository.findById(userId);
    }

    public User linkFingerprint(String userId, Integer templateId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        user.setFingerprintTemplateId(templateId);
        return userRepository.save(user);
    }


    public User addMoneyToWallet(String userId, Double amount) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        if (amount <= 0) {
            throw new RuntimeException("Amount must be positive");
        }

        user.setWalletBalance(user.getWalletBalance() + amount);
        return userRepository.save(user);
    }
}
