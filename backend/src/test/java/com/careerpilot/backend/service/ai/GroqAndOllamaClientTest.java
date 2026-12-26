package com.careerpilot.backend.service.ai;

import com.careerpilot.backend.config.AiProviderConfig;
import com.careerpilot.backend.exception.AiServiceUnavailableException;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;
import tools.jackson.databind.json.JsonMapper;

import java.io.IOException;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.net.http.HttpTimeoutException;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class GroqAndOllamaClientTest {

    @Mock
    private HttpClient mockHttpClient;

    @Mock
    private HttpResponse<String> mockResponse;

    private ObjectMapper objectMapper;

    @BeforeEach
    void setUp() {
        objectMapper = JsonMapper.builder().build();
    }

    @SuppressWarnings("unchecked")
    @Test
    void groqClientSuccessfulChatCompletionParsesJsonAndSendsBearerAuth() throws Exception {
        String groqPayload = """
                {
                  "id": "chatcmpl-test",
                  "choices": [
                    {
                      "index": 0,
                      "message": {
                        "role": "assistant",
                        "content": "{\\"atsScore\\": 86, \\"summary\\": \\"Strong backend profile\\"}"
                      }
                    }
                  ]
                }
                """;
        when(mockResponse.statusCode()).thenReturn(200);
        when(mockResponse.body()).thenReturn(groqPayload);
        when(mockHttpClient.send(any(HttpRequest.class), any(HttpResponse.BodyHandler.class)))
                .thenReturn(mockResponse);

        GroqClient client = new GroqClient(
                "https://api.groq.com/openai/v1",
                "openai/gpt-oss-120b",
                "test-placeholder-key",
                60,
                objectMapper,
                mockHttpClient
        );

        JsonNode node = client.generateStructuredJson("Return JSON", "Analyze resume");
        assertThat(node.path("atsScore").asInt()).isEqualTo(86);
        assertThat(node.path("summary").asText()).isEqualTo("Strong backend profile");

        ArgumentCaptor<HttpRequest> reqCaptor = ArgumentCaptor.forClass(HttpRequest.class);
        verify(mockHttpClient).send(reqCaptor.capture(), any());
        HttpRequest sent = reqCaptor.getValue();
        assertThat(sent.uri().toString()).isEqualTo("https://api.groq.com/openai/v1/chat/completions");
        assertThat(sent.headers().firstValue("Authorization")).contains("Bearer test-placeholder-key");
        assertThat(sent.headers().firstValue("Content-Type")).contains("application/json");
    }

    @Test
    void groqClientMissingApiKeyFailsSafelyWithoutHttpCall() throws Exception {
        GroqClient client = new GroqClient(
                "https://api.groq.com/openai/v1",
                "openai/gpt-oss-120b",
                "",
                60,
                objectMapper,
                mockHttpClient
        );

        AiProviderStatus status = client.checkStatus();
        assertThat(status.reachable()).isFalse();
        assertThat(status.modelAvailable()).isFalse();
        assertThat(status.provider()).isEqualTo("groq");

        assertThatThrownBy(() -> client.generateStructuredJson("sys", "usr"))
                .isInstanceOf(AiServiceUnavailableException.class)
                .hasMessageContaining("GROQ_API_KEY");

        verifyNoInteractions(mockHttpClient);
    }

    @SuppressWarnings("unchecked")
    @Test
    void groqClientAuthenticationFailureDoesNotLeakKey() throws Exception {
        String fakeSecret = "super-secret-placeholder-999";
        when(mockResponse.statusCode()).thenReturn(401);
        when(mockHttpClient.send(any(HttpRequest.class), any(HttpResponse.BodyHandler.class)))
                .thenReturn(mockResponse);

        GroqClient client = new GroqClient(
                "https://api.groq.com/openai/v1",
                "openai/gpt-oss-120b",
                fakeSecret,
                60,
                objectMapper,
                mockHttpClient
        );

        assertThatThrownBy(() -> client.generateStructuredJson("sys", "usr"))
                .isInstanceOf(AiServiceUnavailableException.class)
                .hasMessageContaining("authentication failed")
                .hasMessageNotContaining(fakeSecret);
    }

    @SuppressWarnings("unchecked")
    @Test
    void groqClientRateLimitReturnsCleanUnavailableError() throws Exception {
        when(mockResponse.statusCode()).thenReturn(429);
        when(mockHttpClient.send(any(HttpRequest.class), any(HttpResponse.BodyHandler.class)))
                .thenReturn(mockResponse);

        GroqClient client = new GroqClient(
                "https://api.groq.com/openai/v1",
                "openai/gpt-oss-120b",
                "test-placeholder-key",
                60,
                objectMapper,
                mockHttpClient
        );

        assertThatThrownBy(() -> client.generateStructuredJson("sys", "usr"))
                .isInstanceOf(AiServiceUnavailableException.class)
                .hasMessageContaining("rate limit");
    }

    @SuppressWarnings("unchecked")
    @Test
    void groqClientTimeoutThrowsAiServiceUnavailable() throws Exception {
        when(mockHttpClient.send(any(HttpRequest.class), any(HttpResponse.BodyHandler.class)))
                .thenThrow(new HttpTimeoutException("request timed out"));

        GroqClient client = new GroqClient(
                "https://api.groq.com/openai/v1",
                "openai/gpt-oss-120b",
                "test-placeholder-key",
                60,
                objectMapper,
                mockHttpClient
        );

        assertThatThrownBy(() -> client.generateStructuredJson("sys", "usr"))
                .isInstanceOf(AiServiceUnavailableException.class)
                .hasMessageContaining("timed out");
    }

    @SuppressWarnings("unchecked")
    @Test
    void groqClientMalformedOrEmptyChoicesFailsSafely() throws Exception {
        when(mockResponse.statusCode()).thenReturn(200);
        when(mockResponse.body()).thenReturn("{\"choices\": []}");
        when(mockHttpClient.send(any(HttpRequest.class), any(HttpResponse.BodyHandler.class)))
                .thenReturn(mockResponse);

        GroqClient client = new GroqClient(
                "https://api.groq.com/openai/v1",
                "openai/gpt-oss-120b",
                "test-placeholder-key",
                60,
                objectMapper,
                mockHttpClient
        );

        assertThatThrownBy(() -> client.generateStructuredJson("sys", "usr"))
                .isInstanceOf(AiServiceUnavailableException.class)
                .hasMessageContaining("empty response");
    }

    @SuppressWarnings("unchecked")
    @Test
    void ollamaClientContinuesWorkingWithMockedHttp() throws Exception {
        String ollamaPayload = """
                {
                  "message": {
                    "role": "assistant",
                    "content": "```json\\n{\\"atsScore\\": 79, \\"summary\\": \\"Solid\\"}\\n```"
                  }
                }
                """;
        when(mockResponse.statusCode()).thenReturn(200);
        when(mockResponse.body()).thenReturn(ollamaPayload);
        when(mockHttpClient.send(any(HttpRequest.class), any(HttpResponse.BodyHandler.class)))
                .thenReturn(mockResponse);

        OllamaClient ollama = new OllamaClient(
                "http://localhost:11434",
                "qwen2.5:7b",
                60,
                objectMapper,
                mockHttpClient
        );

        JsonNode parsed = ollama.generateStructuredJson("sys", "usr");
        assertThat(parsed.path("atsScore").asInt()).isEqualTo(79);
        assertThat(ollama.getProviderName()).isEqualTo("ollama");
    }

    @Test
    void aiProviderConfigRoutesBetweenOllamaAndGroq() {
        OllamaClient ollama = new OllamaClient("http://localhost:11434", "qwen2.5:7b", 60, objectMapper, mockHttpClient);
        GroqClient groq = new GroqClient("https://api.groq.com/openai/v1", "openai/gpt-oss-120b", "", 60, objectMapper, mockHttpClient);
        AiProviderConfig config = new AiProviderConfig();

        assertThat(config.activeAiProviderClient("ollama", ollama, groq)).isSameAs(ollama);
        assertThat(config.activeAiProviderClient("groq", ollama, groq)).isSameAs(groq);
        assertThatThrownBy(() -> config.activeAiProviderClient("invalid", ollama, groq))
                .isInstanceOf(IllegalStateException.class)
                .hasMessageContaining("Unsupported app.ai.provider");
    }

    @SuppressWarnings("unchecked")
    @Test
    void groqCheckStatusListsModelWhenPresent() throws Exception {
        when(mockResponse.statusCode()).thenReturn(200);
        when(mockResponse.body()).thenReturn("{\"data\":[{\"id\":\"openai/gpt-oss-120b\"}]}");
        when(mockHttpClient.send(any(HttpRequest.class), any(HttpResponse.BodyHandler.class)))
                .thenReturn(mockResponse);

        GroqClient client = new GroqClient(
                "https://api.groq.com/openai/v1",
                "openai/gpt-oss-120b",
                "test-placeholder-key",
                60,
                objectMapper,
                mockHttpClient
        );
        AiProviderStatus status = client.checkStatus();
        assertThat(status.reachable()).isTrue();
        assertThat(status.modelAvailable()).isTrue();
        assertThat(status.provider()).isEqualTo("groq");
        assertThat(status.model()).isEqualTo("openai/gpt-oss-120b");
    }
}
