package com.careerpilot.backend.config;

import com.careerpilot.backend.service.ai.AiProviderClient;
import com.careerpilot.backend.service.ai.GroqClient;
import com.careerpilot.backend.service.ai.OllamaClient;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Primary;

@Configuration
public class AiProviderConfig {

    private static final Logger log = LoggerFactory.getLogger(AiProviderConfig.class);

    @Bean
    @Primary
    public AiProviderClient activeAiProviderClient(
            @Value("${app.ai.provider:ollama}") String provider,
            OllamaClient ollamaClient,
            GroqClient groqClient) {
        String normalized = provider == null ? "ollama" : provider.trim().toLowerCase();
        AiProviderClient selected = switch (normalized) {
            case "ollama" -> ollamaClient;
            case "groq" -> groqClient;
            default -> throw new IllegalStateException(
                    "Unsupported app.ai.provider='" + provider + "'. Allowed values: ollama, groq");
        };
        log.info("Configured active AI provider: {} (model={})", selected.getProviderName(), selected.getModel());
        return selected;
    }
}
