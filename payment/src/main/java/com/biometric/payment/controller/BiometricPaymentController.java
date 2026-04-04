package com.biometric.payment.controller;

import com.biometric.payment.dto.BiometricPaymentRequest;
import com.biometric.payment.dto.SecurePayload;
import com.biometric.payment.model.Transaction;
import com.biometric.payment.service.PaymentService;
import org.springframework.web.bind.annotation.*;
import jakarta.validation.Valid;

import javax.crypto.Cipher;
import javax.crypto.spec.GCMParameterSpec;
import javax.crypto.spec.SecretKeySpec;
import java.nio.ByteBuffer;
import java.security.MessageDigest;
import java.util.Base64;
import java.util.HexFormat;

@RestController
@RequestMapping("/api/biometric-payments")
public class BiometricPaymentController {

    private final PaymentService paymentService;

    public BiometricPaymentController(PaymentService paymentService) {
        this.paymentService = paymentService;
    }

    @PostMapping
    public Transaction pay(@Valid @RequestBody BiometricPaymentRequest request) {
        return paymentService.processBiometricPayment(
                request.getTemplateId(),
                request.getMerchantId(),
                request.getAmount()
        );
    }
    @PostMapping("/api/secure-biometric-pay")
    public String decrypt(@RequestBody SecurePayload payload) throws Exception {

        byte[] sharedSecret = HexFormat.of().parseHex(
                "1A6FD3F1724644B32AAFA4E3E080484755272F10CF5C573E99DACBEACF667386"
        );

        MessageDigest sha256 = MessageDigest.getInstance("SHA-256");
        byte[] aesKey = sha256.digest(sharedSecret);

        Cipher cipher = Cipher.getInstance("AES/GCM/NoPadding");
        byte[] iv = Base64.getDecoder().decode(payload.getIv());
        byte[] tag = Base64.getDecoder().decode(payload.getTag());
        byte[] ct = Base64.getDecoder().decode(payload.getCiphertext());

        GCMParameterSpec spec = new GCMParameterSpec(128, iv);
        SecretKeySpec key = new SecretKeySpec(aesKey, "AES");

        cipher.init(Cipher.DECRYPT_MODE, key, spec);
        byte[] plaintext = cipher.doFinal(
                ByteBuffer.allocate(ct.length + tag.length)
                        .put(ct).put(tag).array()
        );

        return new String(plaintext);
    }

}
