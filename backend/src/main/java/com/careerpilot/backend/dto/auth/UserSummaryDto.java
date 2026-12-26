package com.careerpilot.backend.dto.auth;

import java.time.LocalDateTime;

public record UserSummaryDto(
        Long id,
        String fullName,
        String email,
        String role,
        String themePreference,
        boolean emailNotifications,
        LocalDateTime createdAt
) {
}
