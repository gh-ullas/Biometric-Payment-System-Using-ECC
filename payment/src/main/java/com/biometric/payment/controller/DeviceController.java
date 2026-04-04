package com.biometric.payment.controller;

import com.biometric.payment.model.DeviceTask;
import com.biometric.payment.service.DeviceTaskService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;
import java.util.Optional;

@Slf4j
@RestController
@RequestMapping("/api/device")
@CrossOrigin(origins = "*")
public class DeviceController {

    private final DeviceTaskService deviceTaskService;

    public DeviceController(DeviceTaskService deviceTaskService) {
        this.deviceTaskService = deviceTaskService;
    }

    // ──────────────────────────────────────────────
    // API 1: Create ENROLL task (called by frontend)
    // ──────────────────────────────────────────────
    @PostMapping("/enroll")
    public ResponseEntity<?> createEnrollTask(@RequestBody Map<String, String> body) {
        try {
            String phone = body.get("phone");
            if (phone == null || phone.isBlank()) {
                return ResponseEntity.badRequest().body(Map.of("error", "Phone number is required"));
            }
            DeviceTask task = deviceTaskService.createEnrollTask(phone);
            return ResponseEntity.ok(Map.of(
                    "message", "Enrollment task created. Place finger on device.",
                    "taskId", task.getId(),
                    "status", task.getStatus()
            ));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    // ──────────────────────────────────────────────
    // API 2: Create PAYMENT task (called by frontend)
    // ──────────────────────────────────────────────
    @PostMapping("/payment")
    public ResponseEntity<?> createPaymentTask(@RequestBody Map<String, Object> body) {
        try {
            String phone = (String) body.get("phone");
            String merchantId = (String) body.get("merchantId");
            Double amount = body.get("amount") instanceof Number
                    ? ((Number) body.get("amount")).doubleValue()
                    : Double.parseDouble(body.get("amount").toString());

            if (phone == null || phone.isBlank()) {
                return ResponseEntity.badRequest().body(Map.of("error", "Customer phone is required"));
            }
            if (merchantId == null || merchantId.isBlank()) {
                return ResponseEntity.badRequest().body(Map.of("error", "Merchant ID is required"));
            }

            DeviceTask task = deviceTaskService.createPaymentTask(phone, merchantId, amount);
            return ResponseEntity.ok(Map.of(
                    "message", "Payment task created. Ask customer to place finger.",
                    "taskId", task.getId(),
                    "status", task.getStatus()
            ));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    // ──────────────────────────────────────────────
    // API 3: ESP32 polls for next task (called by ESP32)
    // ──────────────────────────────────────────────
    @GetMapping("/task")
    public ResponseEntity<?> pollTask(@RequestParam String deviceId) {
        Optional<DeviceTask> taskOpt = deviceTaskService.pollTask(deviceId);

        if (taskOpt.isEmpty()) {
            return ResponseEntity.ok(Map.of("task", "NONE"));
        }

        DeviceTask task = taskOpt.get();
        return ResponseEntity.ok(Map.of(
                "task", task.getType(),
                "taskId", task.getId(),
                "phone", task.getPhone() != null ? task.getPhone() : "",
                "merchantId", task.getMerchantId() != null ? task.getMerchantId() : "",
                "amount", task.getAmount() != null ? task.getAmount() : 0
        ));
    }

    // ──────────────────────────────────────────────
    // API 4: ESP32 completes a task (called by ESP32)
    // ──────────────────────────────────────────────
    @PostMapping("/complete")
    public ResponseEntity<?> completeTask(@RequestBody Map<String, Object> body) {
        try {
            String taskId = (String) body.get("taskId");
            Integer templateId = body.get("templateId") instanceof Number
                    ? ((Number) body.get("templateId")).intValue()
                    : null;

            if (taskId == null || taskId.isBlank()) {
                return ResponseEntity.badRequest().body(Map.of("error", "taskId is required"));
            }

            DeviceTask completed = deviceTaskService.completeTask(taskId, templateId);
            return ResponseEntity.ok(Map.of(
                    "message", "Task completed successfully",
                    "taskId", completed.getId(),
                    "status", completed.getStatus(),
                    "type", completed.getType()
            ));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    // ──────────────────────────────────────────────
    // Frontend polls task status
    // ──────────────────────────────────────────────
    @GetMapping("/task/status/{taskId}")
    public ResponseEntity<?> getTaskStatus(@PathVariable String taskId) {
        try {
            DeviceTask task = deviceTaskService.getTaskStatus(taskId);
            return ResponseEntity.ok(Map.of(
                    "taskId", task.getId(),
                    "type", task.getType(),
                    "status", task.getStatus(),
                    "templateId", task.getTemplateId() != null ? task.getTemplateId() : ""
            ));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }
}
