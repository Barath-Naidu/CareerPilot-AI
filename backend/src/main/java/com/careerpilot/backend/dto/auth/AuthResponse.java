package com.careerpilot.backend.dto.auth;

public record AuthResponse(
        String token,
        String tokenType,
        long expiresIn,
        UserSummaryDto user
) {
}
