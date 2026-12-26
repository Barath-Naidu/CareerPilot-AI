package com.careerpilot.backend.dto.settings;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record SettingsDto(
        String fullName,
        String email,
        String themePreference,
        boolean emailNotifications,
        String ollamaBaseUrl,
        String ollamaModel
) {
    public record UpdatePreferencesRequest(
            String fullName,
            String themePreference,
            Boolean emailNotifications
    ) {
    }

    public record ChangePasswordRequest(
            @NotBlank(message = "Current password is required") String currentPassword,
            @NotBlank(message = "New password is required")
            @Size(min = 8, max = 100, message = "New password must be at least 8 characters")
            String newPassword
    ) {
    }

    public record DeleteAccountRequest(
            @NotBlank(message = "Password is required to delete account") String password
    ) {
    }
}
