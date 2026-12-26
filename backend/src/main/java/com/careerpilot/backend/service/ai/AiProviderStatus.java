package com.careerpilot.backend.service.ai;

public record AiProviderStatus(
        boolean reachable,
        boolean modelAvailable,
        String model,
        String baseUrl,
        String message,
        String provider
) {
}
