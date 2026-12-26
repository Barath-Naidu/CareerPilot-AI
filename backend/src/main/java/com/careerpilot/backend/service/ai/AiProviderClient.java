package com.careerpilot.backend.service.ai;

import tools.jackson.databind.JsonNode;

public interface AiProviderClient {

    String getProviderName();

    String getModel();

    String getBaseUrl();

    AiProviderStatus checkStatus();

    JsonNode generateStructuredJson(String systemPrompt, String userPrompt);
}
