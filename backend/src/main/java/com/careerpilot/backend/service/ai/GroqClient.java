package com.careerpilot.backend.service.ai;

import com.careerpilot.backend.exception.AiServiceUnavailableException;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.net.http.HttpTimeoutException;
import java.time.Duration;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Component
public class GroqClient implements AiProviderClient {

    private static final Logger log = LoggerFactory.getLogger(GroqClient.class);

    private final String baseUrl;
    private final String model;
    private final String apiKey;
    private final Duration timeout;
    private final ObjectMapper objectMapper;
    private final HttpClient httpClient;

    @Autowired
    public GroqClient(
            @Value("${app.ai.groq.base-url:https://api.groq.com/openai/v1}") String baseUrl,
            @Value("${app.ai.groq.model:openai/gpt-oss-120b}") String model,
            @Value("${app.ai.groq.api-key:}") String apiKey,
            @Value("${app.ai.groq.connect-timeout-seconds:10}") long connectTimeoutSeconds,
            @Value("${app.ai.groq.timeout-seconds:60}") long timeoutSeconds,
            ObjectMapper objectMapper) {
        this(
                baseUrl,
                model,
                apiKey,
                timeoutSeconds,
                objectMapper,
                HttpClient.newBuilder()
                        .connectTimeout(Duration.ofSeconds(Math.max(2, connectTimeoutSeconds)))
                        .build()
        );
    }

    GroqClient(
            String baseUrl,
            String model,
            String apiKey,
            long timeoutSeconds,
            ObjectMapper objectMapper,
            HttpClient httpClient) {
        this.baseUrl = baseUrl.endsWith("/") ? baseUrl.substring(0, baseUrl.length() - 1) : baseUrl;
        this.model = model;
        this.apiKey = apiKey != null ? apiKey.trim() : "";
        this.timeout = Duration.ofSeconds(Math.max(5, timeoutSeconds));
        this.objectMapper = objectMapper;
        this.httpClient = httpClient;
    }

    @Override
    public String getProviderName() {
        return "groq";
    }

    @Override
    public String getModel() {
        return model;
    }

    @Override
    public String getBaseUrl() {
        return baseUrl;
    }

    @Override
    public AiProviderStatus checkStatus() {
        if (apiKey.isEmpty()) {
            return new AiProviderStatus(
                    false,
                    false,
                    model,
                    baseUrl,
                    "Groq API key is not configured. Set GROQ_API_KEY in environment variables.",
                    "groq"
            );
        }

        try {
            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create(baseUrl + "/models"))
                    .timeout(Duration.ofSeconds(5))
                    .header("Authorization", "Bearer " + apiKey)
                    .GET()
                    .build();

            HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());
            int status = response.statusCode();
            if (status == 401 || status == 403) {
                return new AiProviderStatus(
                        false, false, model, baseUrl, "Groq authentication failed (HTTP " + status + "). Verify GROQ_API_KEY.", "groq");
            }
            if (status == 429) {
                return new AiProviderStatus(
                        true, false, model, baseUrl, "Groq rate limit reached while checking status (HTTP 429).", "groq");
            }
            if (status != 200) {
                return new AiProviderStatus(
                        false, false, model, baseUrl, "Groq returned HTTP " + status + ".", "groq");
            }

            JsonNode root = objectMapper.readTree(response.body());
            JsonNode data = root.path("data");
            boolean modelFound = false;
            if (data.isArray()) {
                for (JsonNode entry : data) {
                    if (model.equalsIgnoreCase(entry.path("id").asText(""))) {
                        modelFound = true;
                        break;
                    }
                }
            }
            String message = modelFound
                    ? "GroqCloud is connected and " + model + " is ready"
                    : "GroqCloud is reachable, but model '" + model + "' was not listed in /models";
            return new AiProviderStatus(true, modelFound, model, baseUrl, message, "groq");
        } catch (InterruptedException ex) {
            Thread.currentThread().interrupt();
            return new AiProviderStatus(false, false, model, baseUrl, "Groq status check interrupted", "groq");
        } catch (Exception ex) {
            return new AiProviderStatus(false, false, model, baseUrl,
                    "Unable to reach GroqCloud: " + ex.getClass().getSimpleName(), "groq");
        }
    }

    @Override
    public JsonNode generateStructuredJson(String systemPrompt, String userPrompt) {
        if (apiKey.isEmpty()) {
            log.warn("GroqCloud call rejected: GROQ_API_KEY is missing");
            throw new AiServiceUnavailableException(
                    "GroqCloud AI is not configured. Please set GROQ_API_KEY on the server.");
        }

        Map<String, Object> payload = new LinkedHashMap<>();
        payload.put("model", model);
        payload.put("temperature", 0.2);
        payload.put("response_format", Map.of("type", "json_object"));
        payload.put("messages", List.of(
                Map.of("role", "system", "content", systemPrompt),
                Map.of("role", "user", "content", userPrompt)
        ));

        String requestBody;
        try {
            requestBody = objectMapper.writeValueAsString(payload);
        } catch (Exception e) {
            throw new IllegalStateException("Failed to serialize GroqCloud request", e);
        }

        HttpResponse<String> response;
        try {
            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create(baseUrl + "/chat/completions"))
                    .timeout(timeout)
                    .header("Authorization", "Bearer " + apiKey)
                    .header("Content-Type", "application/json")
                    .POST(HttpRequest.BodyPublishers.ofString(requestBody))
                    .build();
            response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());
        } catch (HttpTimeoutException ex) {
            log.warn("GroqCloud request timed out after {}s for model {}", timeout.toSeconds(), model);
            throw new AiServiceUnavailableException(
                    "GroqCloud AI request timed out. Please retry in a moment.", ex);
        } catch (InterruptedException ex) {
            Thread.currentThread().interrupt();
            throw new AiServiceUnavailableException(
                    "GroqCloud AI request was interrupted.", ex);
        } catch (Exception ex) {
            log.warn("GroqCloud connection error ({}): {}", ex.getClass().getSimpleName(), ex.getMessage());
            throw new AiServiceUnavailableException(
                    "GroqCloud AI is currently unreachable. Please try again shortly.", ex);
        }

        int status = response.statusCode();
        if (status == 401 || status == 403) {
            log.warn("GroqCloud authentication failed with HTTP {}", status);
            throw new AiServiceUnavailableException(
                    "GroqCloud AI authentication failed. Please verify the configured GROQ_API_KEY.");
        }
        if (status == 429) {
            log.warn("GroqCloud rate limit exceeded (HTTP 429) for model {}", model);
            throw new AiServiceUnavailableException(
                    "GroqCloud AI rate limit reached. Please wait a moment and retry.");
        }
        if (status != 200) {
            log.warn("GroqCloud request failed with HTTP {} for model {}", status, model);
            throw new AiServiceUnavailableException(
                    "GroqCloud AI returned HTTP " + status + ". Please retry shortly.");
        }

        JsonNode outer;
        try {
            outer = objectMapper.readTree(response.body());
        } catch (Exception ex) {
            log.warn("Failed to parse GroqCloud envelope JSON: {}", ex.getMessage());
            throw new AiServiceUnavailableException(
                    "GroqCloud AI returned a malformed response. Please retry.", ex);
        }

        JsonNode choices = outer.path("choices");
        if (!choices.isArray() || choices.isEmpty()) {
            log.warn("GroqCloud response contained no choices for model {}", model);
            throw new AiServiceUnavailableException("GroqCloud AI returned an empty response.");
        }

        String content = choices.get(0).path("message").path("content").asText("");
        return AiJsonUtils.parseStructuredContent(objectMapper, content, "GroqCloud AI");
    }
}
