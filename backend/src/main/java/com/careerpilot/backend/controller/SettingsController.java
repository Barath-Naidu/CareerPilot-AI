package com.careerpilot.backend.controller;

import com.careerpilot.backend.dto.settings.SettingsDto;
import com.careerpilot.backend.security.SecurityUtils;
import com.careerpilot.backend.service.SettingsService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/v1/settings")
public class SettingsController {

    private final SettingsService settingsService;
    private final SecurityUtils securityUtils;

    public SettingsController(SettingsService settingsService, SecurityUtils securityUtils) {
        this.settingsService = settingsService;
        this.securityUtils = securityUtils;
    }

    @GetMapping
    public ResponseEntity<SettingsDto> getSettings() {
        return ResponseEntity.ok(settingsService.getSettings(securityUtils.getCurrentUserId()));
    }

    @PutMapping("/preferences")
    public ResponseEntity<SettingsDto> updatePreferences(@RequestBody SettingsDto.UpdatePreferencesRequest request) {
        return ResponseEntity.ok(settingsService.updatePreferences(securityUtils.getCurrentUserId(), request));
    }

    @PutMapping("/password")
    public ResponseEntity<Map<String, String>> changePassword(
            @Valid @RequestBody SettingsDto.ChangePasswordRequest request) {
        settingsService.changePassword(securityUtils.getCurrentUserId(), request);
        return ResponseEntity.ok(Map.of("message", "Password updated successfully"));
    }

    @DeleteMapping("/account")
    public ResponseEntity<Map<String, String>> deleteAccount(
            @Valid @RequestBody SettingsDto.DeleteAccountRequest request,
            @RequestHeader(value = "Authorization", required = false) String authHeader) {
        settingsService.deleteAccount(securityUtils.getCurrentUserId(), request, authHeader);
        return ResponseEntity.ok(Map.of("message", "Account deleted successfully"));
    }
}
