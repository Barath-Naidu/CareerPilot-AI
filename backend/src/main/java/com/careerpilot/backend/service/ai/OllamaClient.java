package com.careerpilot.backend.service.ai;

import com.careerpilot.backend.exception.AiServiceUnavailableException;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Component
public class OllamaClient {

    private static final Logger log = LoggerFactory.getLogger(OllamaClient.class);

    private final String baseUrl;
    private final String model;
    private final Duration timeout;
    private final ObjectMapper objectMapper;
    private final HttpClient httpClient;

    public OllamaClient(
            @Value("${app.ai.ollama.base-url:http://localhost:11434}") String baseUrl,
            @Value("${app.ai.ollama.model:qwen2.5:7b}") String model,
            @Value("${app.ai.ollama.timeout-seconds:120}") long timeoutSeconds,
            ObjectMapper objectMapper) {
        this.baseUrl = baseUrl.endsWith("/") ? baseUrl.substring(0, baseUrl.length() - 1) : baseUrl;
        this.model = model;
        this.timeout = Duration.ofSeconds(Math.max(15, timeoutSeconds));
        this.objectMapper = objectMapper;
        this.httpClient = HttpClient.newBuilder()
                .connectTimeout(Duration.ofSeconds(5))
                .build();
    }

    public String getModel() {
        return model;
    }

    public String getBaseUrl() {
        return baseUrl;
    }

    public OllamaStatus checkStatus() {
        try {
            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create(baseUrl + "/api/tags"))
                    .timeout(Duration.ofSeconds(5))
                    .GET()
                    .build();
            HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());
            if (response.statusCode() != 200) {
                return new OllamaStatus(false, false, model, baseUrl, "Ollama returned HTTP " + response.statusCode());
            }
            JsonNode root = objectMapper.readTree(response.body());
            JsonNode models = root.path("models");
            boolean modelFound = false;
            if (models.isArray()) {
                for (JsonNode m : models) {
                    String name = m.path("name").asText("");
                    if (name.equalsIgnoreCase(model) || name.startsWith(model + ":")) {
                        modelFound = true;
                        break;
                    }
                }
            }
            String message = modelFound
                    ? "Ollama is running and " + model + " is ready"
                    : "Ollama is running, but model '" + model + "' was not found in /api/tags";
            return new OllamaStatus(true, modelFound, model, baseUrl, message);
        } catch (Exception ex) {
            return new OllamaStatus(false, false, model, baseUrl,
                    "Unable to reach Ollama at " + baseUrl + ": " + ex.getMessage());
        }
    }

    public JsonNode generateStructuredJson(String systemPrompt, String userPrompt) {
        Map<String, Object> payload = new LinkedHashMap<>();
        payload.put("model", model);
        payload.put("stream", false);
        payload.put("format", "json");
        payload.put("options", Map.of("temperature", 0.2));
        payload.put("messages", List.of(
                Map.of("role", "system", "content", systemPrompt),
                Map.of("role", "user", "content", userPrompt)
        ));

        String requestBody;
        try {
            requestBody = objectMapper.writeValueAsString(payload);
        } catch (Exception e) {
            throw new IllegalStateException("Failed to serialize Ollama request", e);
        }

        HttpResponse<String> response;
        try {
            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create(baseUrl + "/api/chat"))
                    .timeout(timeout)
                    .header("Content-Type", "application/json")
                    .POST(HttpRequest.BodyPublishers.ofString(requestBody))
                    .build();
            response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());
        } catch (Exception ex) {
            log.warn("Ollama request failed: {}", ex.getMessage());
            throw new AiServiceUnavailableException(
                    "Local AI (Ollama / " + model + ") is currently unavailable. Please ensure Ollama is running at "
                            + baseUrl + " with model " + model + ".", ex);
        }

        if (response.statusCode() != 200) {
            log.warn("Ollama HTTP {}: {}", response.statusCode(), response.body());
            throw new AiServiceUnavailableException(
                    "Local AI (Ollama) returned HTTP " + response.statusCode() + ". Verify model '" + model + "' is installed.");
        }

        try {
            JsonNode outer = objectMapper.readTree(response.body());
            String content = outer.path("message").path("content").asText("");
            if (content.isBlank()) {
                throw new AiServiceUnavailableException("Local AI returned an empty response.");
            }
            String cleaned = stripMarkdownFences(content);
            return objectMapper.readTree(cleaned);
        } catch (AiServiceUnavailableException ex) {
            throw ex;
        } catch (Exception ex) {
            log.warn("Failed to parse Ollama JSON response: {}", ex.getMessage());
            throw new AiServiceUnavailableException(
                    "Local AI returned an invalid JSON response. Please retry.", ex);
        }
    }

    private String stripMarkdownFences(String raw) {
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

    public record OllamaStatus(
            boolean reachable,
            boolean modelAvailable,
            String model,
            String baseUrl,
            String message
    ) {
    }
}
