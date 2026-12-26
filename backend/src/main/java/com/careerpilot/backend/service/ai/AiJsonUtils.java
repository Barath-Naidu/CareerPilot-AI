package com.careerpilot.backend.service.ai;

import com.careerpilot.backend.exception.AiServiceUnavailableException;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

final class AiJsonUtils {

    private AiJsonUtils() {
    }

    static JsonNode parseStructuredContent(ObjectMapper objectMapper, String rawContent, String providerLabel) {
        if (rawContent == null || rawContent.isBlank()) {
            throw new AiServiceUnavailableException(providerLabel + " returned an empty response.");
        }
        String cleaned = stripMarkdownFences(rawContent);
        try {
            return objectMapper.readTree(cleaned);
        } catch (Exception firstError) {
            int firstBrace = cleaned.indexOf('{');
            int lastBrace = cleaned.lastIndexOf('}');
            if (firstBrace >= 0 && lastBrace > firstBrace) {
                String slice = cleaned.substring(firstBrace, lastBrace + 1);
                try {
                    return objectMapper.readTree(slice);
                } catch (Exception ignored) {
                    // Fall through to unified error below
                }
            }
            throw new AiServiceUnavailableException(
                    providerLabel + " returned an invalid JSON response. Please retry.", firstError);
        }
    }

    static String stripMarkdownFences(String raw) {
        String trimmed = raw.trim();
        if (trimmed.startsWith("```")) {
            int firstNewline = trimmed.indexOf('\n');
            if (firstNewline > 0) {
                trimmed = trimmed.substring(firstNewline + 1);
            }
            if (trimmed.endsWith("```")) {
                trimmed = trimmed.substring(0, trimmed.length() - 3);
            }
        }
        return trimmed.trim();
    }
}
