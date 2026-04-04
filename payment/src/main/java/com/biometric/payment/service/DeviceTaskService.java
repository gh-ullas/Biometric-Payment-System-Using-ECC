package com.biometric.payment.service;

import com.biometric.payment.model.DeviceTask;
import com.biometric.payment.model.Merchant;
import com.biometric.payment.model.Transaction;
import com.biometric.payment.model.User;
import com.biometric.payment.repository.DeviceTaskRepository;
import com.biometric.payment.repository.TransactionRepository;
import com.biometric.payment.repository.UserRepository;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.List;
import java.util.Optional;

@Slf4j
@Service
public class DeviceTaskService {

    private final DeviceTaskRepository taskRepository;
    private final UserRepository userRepository;
    private final MerchantService merchantService;
    private final TransactionRepository transactionRepository;

    private static final long TASK_TIMEOUT_SECONDS = 20;

    public DeviceTaskService(
            DeviceTaskRepository taskRepository,
            UserRepository userRepository,
            MerchantService merchantService,
            TransactionRepository transactionRepository
    ) {
        this.taskRepository = taskRepository;
        this.userRepository = userRepository;
        this.merchantService = merchantService;
        this.transactionRepository = transactionRepository;
    }

    // ──────────────────────────────────────────────
    // API 1: Create ENROLL task
    // ──────────────────────────────────────────────
    public DeviceTask createEnrollTask(String phone) {
        // Validate user exists with this phone
        userRepository.findByPhone(phone)
                .orElseThrow(() -> new RuntimeException("No user found with phone: " + phone));

        DeviceTask task = new DeviceTask();
        task.setDeviceId("esp32_1");
        task.setType("ENROLL");
        task.setStatus("PENDING");
        task.setPhone(phone);
        task.setCreatedAt(Instant.now());
        task.setExpiresAt(Instant.now().plusSeconds(TASK_TIMEOUT_SECONDS));

        log.info("Created ENROLL task for phone: {}", phone);
        return taskRepository.save(task);
    }

    // ──────────────────────────────────────────────
    // API 2: Create PAYMENT task
    // ──────────────────────────────────────────────
    public DeviceTask createPaymentTask(String phone, String merchantId, Double amount) {
        // Validate amount
        if (amount == null || amount < 1 || amount > 5000) {
            throw new RuntimeException("Amount must be between ₹1 and ₹5000");
        }

        // Validate user exists
        User user = userRepository.findByPhone(phone)
                .orElseThrow(() -> new RuntimeException("No user found with phone: " + phone));

        // Validate user has fingerprint linked
        if (user.getFingerprintTemplateId() == null) {
            throw new RuntimeException("User has not linked fingerprint yet");
        }

        // Validate merchant exists
        merchantService.getMerchantById(merchantId);

        // Validate sufficient balance
        if (user.getWalletBalance() < amount) {
            throw new RuntimeException("Insufficient balance. Current: ₹" + user.getWalletBalance());
        }

        DeviceTask task = new DeviceTask();
        task.setDeviceId("esp32_1");
        task.setType("PAYMENT");
        task.setStatus("PENDING");
        task.setPhone(phone);
        task.setMerchantId(merchantId);
        task.setAmount(amount);
        task.setCreatedAt(Instant.now());
        task.setExpiresAt(Instant.now().plusSeconds(TASK_TIMEOUT_SECONDS));

        log.info("Created PAYMENT task: phone={}, merchant={}, amount={}", phone, merchantId, amount);
        return taskRepository.save(task);
    }

    // ──────────────────────────────────────────────
    // API 3: ESP32 polls for next task
    // ──────────────────────────────────────────────
    public Optional<DeviceTask> pollTask(String deviceId) {
        // First expire any stale tasks
        expireOldTasks();

        Optional<DeviceTask> taskOpt = taskRepository
                .findFirstByDeviceIdAndStatusOrderByCreatedAtDesc(deviceId, "PENDING");

        if (taskOpt.isPresent()) {
            DeviceTask task = taskOpt.get();

            // Check if expired
            if (Instant.now().isAfter(task.getExpiresAt())) {
                task.setStatus("FAILED");
                taskRepository.save(task);
                log.info("Task {} expired", task.getId());
                return Optional.empty();
            }

            // Mark as IN_PROGRESS
            task.setStatus("IN_PROGRESS");
            taskRepository.save(task);
            log.info("ESP32 picked up task: id={}, type={}", task.getId(), task.getType());
            return Optional.of(task);
        }

        return Optional.empty();
    }

    // ──────────────────────────────────────────────
    // API 4: ESP32 completes a task
    // ──────────────────────────────────────────────
    public DeviceTask completeTask(String taskId, Integer templateId) {
        DeviceTask task = taskRepository.findById(taskId)
                .orElseThrow(() -> new RuntimeException("Task not found: " + taskId));

        if (!"IN_PROGRESS".equals(task.getStatus())) {
            throw new RuntimeException("Task is not in progress. Current status: " + task.getStatus());
        }

        // Check expiry
        if (Instant.now().isAfter(task.getExpiresAt())) {
            task.setStatus("FAILED");
            taskRepository.save(task);
            throw new RuntimeException("Task has expired");
        }

        if ("ENROLL".equals(task.getType())) {
            completeEnrollment(task, templateId);
        }
        // PAYMENT: Do NOT re-process here.
        // Payment is already handled by SecurePaymentController
        // when ESP32 sends the encrypted payload to /api/payment/biometric-secure.

        task.setTemplateId(templateId);
        task.setStatus("COMPLETED");
        taskRepository.save(task);

        log.info("Task {} completed successfully", taskId);
        return task;
    }

    // ──────────────────────────────────────────────
    // Get task status (for frontend polling)
    // ──────────────────────────────────────────────
    public DeviceTask getTaskStatus(String taskId) {
        DeviceTask task = taskRepository.findById(taskId)
                .orElseThrow(() -> new RuntimeException("Task not found: " + taskId));

        // Auto-expire if needed
        if (("PENDING".equals(task.getStatus()) || "IN_PROGRESS".equals(task.getStatus()))
                && Instant.now().isAfter(task.getExpiresAt())) {
            task.setStatus("FAILED");
            taskRepository.save(task);
        }

        return task;
    }

    // ──────────────────────────────────────────────
    // ENROLL logic: link templateId → user by phone
    // ──────────────────────────────────────────────
    private void completeEnrollment(DeviceTask task, Integer templateId) {
        if (templateId == null) {
            throw new RuntimeException("templateId is required for enrollment");
        }

        User user = userRepository.findByPhone(task.getPhone())
                .orElseThrow(() -> new RuntimeException("User not found for phone: " + task.getPhone()));

        user.setFingerprintTemplateId(templateId);
        userRepository.save(user);

        log.info("Fingerprint linked: templateId={} → user={} (phone={})", templateId, user.getId(), task.getPhone());
    }

    // ──────────────────────────────────────────────
    // Expire stale PENDING/IN_PROGRESS tasks
    // ──────────────────────────────────────────────
    private void expireOldTasks() {
        List<DeviceTask> stalePending = taskRepository.findByStatusAndExpiresAtBefore("PENDING", Instant.now());
        List<DeviceTask> staleInProgress = taskRepository.findByStatusAndExpiresAtBefore("IN_PROGRESS", Instant.now());

        for (DeviceTask task : stalePending) {
            task.setStatus("FAILED");
            taskRepository.save(task);
            log.info("Expired PENDING task: {}", task.getId());
        }
        for (DeviceTask task : staleInProgress) {
            task.setStatus("FAILED");
            taskRepository.save(task);
            log.info("Expired IN_PROGRESS task: {}", task.getId());
        }
    }
}
