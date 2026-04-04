package com.biometric.payment.controller;

import com.biometric.payment.dto.LoginRequest;
import com.biometric.payment.dto.RegisterRequest;
import com.biometric.payment.model.Merchant;
import com.biometric.payment.model.User;
import com.biometric.payment.repository.MerchantRepository;
import com.biometric.payment.repository.UserRepository;
import com.biometric.payment.security.JwtUtil;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "*")
public class AuthController {

    private final UserRepository userRepository;
    private final MerchantRepository merchantRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;

    public AuthController(UserRepository userRepository, MerchantRepository merchantRepository, PasswordEncoder passwordEncoder, JwtUtil jwtUtil) {
        this.userRepository = userRepository;
        this.merchantRepository = merchantRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtUtil = jwtUtil;
    }

    @PostMapping("/register")
    public ResponseEntity<?> register(@Valid @RequestBody RegisterRequest request) {
        String role = request.getRole() != null ? request.getRole().toUpperCase() : "USER";

        if ("MERCHANT".equals(role)) {
            if (merchantRepository.findByPhone(request.getPhone()).isPresent()) {
                return ResponseEntity.badRequest().body(Map.of("error", "Phone number already registered."));
            }
            Merchant merchant = new Merchant();
            merchant.setName(request.getName());
            merchant.setPhone(request.getPhone());
            merchant.setPassword(passwordEncoder.encode(request.getPassword()));
            merchant.setRole(role);
            merchant.setWalletBalance(0.0);
            merchantRepository.save(merchant);
            return ResponseEntity.ok(Map.of("message", "Merchant registered successfully."));
        } else {
            // Default USER
            if (userRepository.findByPhone(request.getPhone()).isPresent()) {
                return ResponseEntity.badRequest().body(Map.of("error", "Phone number already registered."));
            }
            User user = new User();
            user.setName(request.getName());
            user.setPhone(request.getPhone());
            user.setPassword(passwordEncoder.encode(request.getPassword()));
            user.setRole("USER");
            user.setWalletBalance(0.0);
            userRepository.save(user);
            return ResponseEntity.ok(Map.of("message", "User registered successfully."));
        }
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@Valid @RequestBody LoginRequest request) {
        String role = request.getRole() != null ? request.getRole().toUpperCase() : "USER";

        if ("ADMIN".equals(role)) {
            // Admin is stored in users collection with role=ADMIN
            Optional<User> adminOpt = userRepository.findByPhone(request.getPhone());
            if (adminOpt.isPresent() && "ADMIN".equals(adminOpt.get().getRole())
                    && passwordEncoder.matches(request.getPassword(), adminOpt.get().getPassword())) {
                User admin = adminOpt.get();
                String token = jwtUtil.generateToken(admin.getId(), "ADMIN");
                Map<String, Object> response = new HashMap<>();
                response.put("token", token);
                response.put("admin", Map.of("id", admin.getId(), "name", admin.getName(), "phone", admin.getPhone(), "role", "ADMIN"));
                return ResponseEntity.ok(response);
            }
        } else if ("MERCHANT".equals(role)) {
            Optional<Merchant> merchantOpt = merchantRepository.findByPhone(request.getPhone());
            if (merchantOpt.isPresent() && passwordEncoder.matches(request.getPassword(), merchantOpt.get().getPassword())) {
                Merchant m = merchantOpt.get();
                String token = jwtUtil.generateToken(m.getId(), "MERCHANT");
                Map<String, Object> response = new HashMap<>();
                response.put("token", token);
                response.put("merchant", m);
                return ResponseEntity.ok(response);
            }
        } else {
            // Default USER
            Optional<User> userOpt = userRepository.findByPhone(request.getPhone());
            if (userOpt.isPresent() && "USER".equals(userOpt.get().getRole())
                    && passwordEncoder.matches(request.getPassword(), userOpt.get().getPassword())) {
                User u = userOpt.get();
                String token = jwtUtil.generateToken(u.getId(), "USER");
                Map<String, Object> response = new HashMap<>();
                response.put("token", token);
                response.put("user", u);
                return ResponseEntity.ok(response);
            }
        }

        return ResponseEntity.status(401).body(Map.of("error", "Invalid phone number or password."));
    }
}
