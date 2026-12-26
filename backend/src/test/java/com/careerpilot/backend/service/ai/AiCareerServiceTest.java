package com.careerpilot.backend.service.ai;

import com.careerpilot.backend.exception.AiServiceUnavailableException;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;
import tools.jackson.databind.json.JsonMapper;

import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class AiCareerServiceTest {

    @Mock
    private AiProviderClient aiProviderClient;

    private ObjectMapper objectMapper;
    private AiCareerService aiCareerService;

    @BeforeEach
    void setUp() {
        objectMapper = JsonMapper.builder().build();
        aiCareerService = new AiCareerService(aiProviderClient);
    }

    @Test
    void analyzeResumeParsesStructuredJson() throws Exception {
        JsonNode mockResponse = objectMapper.readTree("""
                {
                  "atsScore": 84,
                  "overallScore": 81,
                  "summary": "Strong Java backend profile with measurable delivery.",
                  "strengths": ["Spring Boot expertise", "MySQL optimization"],
                  "weaknesses": ["Missing Kubernetes metrics"],
                  "suggestions": ["Add latency numbers to API bullets"],
                  "keywordsDetected": ["Java", "Spring Boot", "MySQL"],
                  "improvedSummary": "Senior Java engineer delivering resilient APIs."
                }
                """);
        when(aiProviderClient.generateStructuredJson(anyString(), anyString())).thenReturn(mockResponse);

        AiCareerService.ResumeAnalysisResult result = aiCareerService.analyzeResume(
                "Experienced Java and Spring Boot engineer", "Senior Backend Engineer");

        assertThat(result.atsScore()).isEqualTo(84);
        assertThat(result.overallScore()).isEqualTo(81);
        assertThat(result.strengths()).containsExactly("Spring Boot expertise", "MySQL optimization");
        assertThat(result.keywordsDetected()).contains("Java", "Spring Boot");
    }

    @Test
    void analyzeResumePropagatesAiUnavailableWithoutFabricatingResults() {
        when(aiProviderClient.generateStructuredJson(anyString(), anyString()))
                .thenThrow(new AiServiceUnavailableException("AI provider is offline"));

        assertThatThrownBy(() -> aiCareerService.analyzeResume("Sample text", "Engineer"))
                .isInstanceOf(AiServiceUnavailableException.class)
                .hasMessageContaining("AI provider is offline");
    }

    @Test
    void generateLearningRoadmapParsesTasks() throws Exception {
        JsonNode mockResponse = objectMapper.readTree("""
                {
                  "title": "Distributed Systems Roadmap",
                  "description": "8-week path covering Kafka and Kubernetes.",
                  "estimatedWeeks": 8,
                  "tasks": [
                    {
                      "title": "Master Kafka Producer/Consumer Patterns",
                      "description": "Build an event-driven order pipeline.",
                      "resourceType": "PROJECT",
                      "resourceUrl": "https://kafka.apache.org/documentation/",
                      "phaseOrder": 1,
                      "estimatedHours": 8
                    }
                  ]
                }
                """);
        when(aiProviderClient.generateStructuredJson(anyString(), anyString())).thenReturn(mockResponse);

        AiCareerService.RoadmapPlan plan = aiCareerService.generateLearningRoadmap(
                "Staff Engineer", List.of("Kafka", "Kubernetes"), "Java developer");

        assertThat(plan.title()).isEqualTo("Distributed Systems Roadmap");
        assertThat(plan.estimatedWeeks()).isEqualTo(8);
        assertThat(plan.tasks()).hasSize(1);
        assertThat(plan.tasks().get(0).title()).contains("Kafka");
    }

    @Test
    void matchResumeAndEvaluateInterviewPreserveFormats() throws Exception {
        JsonNode matchNode = objectMapper.readTree("""
                {
                  "matchScore": 88,
                  "matchedSkills": ["Java", "Spring Boot"],
                  "missingSkills": ["Kubernetes"],
                  "strengths": ["REST API architecture"],
                  "recommendations": ["Add container deployment metrics"],
                  "aiFeedback": "Strong backend fit."
                }
                """);
        when(aiProviderClient.generateStructuredJson(anyString(), anyString())).thenReturn(matchNode);

        AiCareerService.JobMatchResult match = aiCareerService.matchResumeToJob(
                "Java Spring Boot engineer", "Backend Engineer", "Acme", "Java, Spring Boot, Kubernetes");
        assertThat(match.matchScore()).isEqualTo(88);
        assertThat(match.matchedSkills()).containsExactly("Java", "Spring Boot");
        assertThat(match.missingSkills()).containsExactly("Kubernetes");

        JsonNode evalNode = objectMapper.readTree("""
                {
                  "score": 91,
                  "feedback": "Clear explanation of JWT stateless verification.",
                  "strengths": ["Security depth"],
                  "improvements": ["Mention token revocation"]
                }
                """);
        when(aiProviderClient.generateStructuredJson(anyString(), anyString())).thenReturn(evalNode);

        AiCareerService.AnswerEvaluation eval = aiCareerService.evaluateInterviewAnswer(
                "Java Engineer", "How does JWT auth work?", "Signature and claims", "Signed HMAC tokens");
        assertThat(eval.score()).isEqualTo(91);
        assertThat(eval.strengths()).containsExactly("Security depth");
    }
}
