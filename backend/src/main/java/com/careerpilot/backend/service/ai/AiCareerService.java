package com.careerpilot.backend.service.ai;

import org.springframework.stereotype.Service;
import tools.jackson.databind.JsonNode;

import java.util.ArrayList;
import java.util.List;

@Service
public class AiCareerService {

    private final AiProviderClient aiProviderClient;

    public AiCareerService(AiProviderClient aiProviderClient) {
        this.aiProviderClient = aiProviderClient;
    }

    public String getModelName() {
        return aiProviderClient.getModel();
    }

    public AiProviderStatus getStatus() {
        return aiProviderClient.checkStatus();
    }

    public ResumeAnalysisResult analyzeResume(String resumeText, String targetRole) {
        String systemPrompt = """
                You are an expert ATS recruiter and career coach. Analyze the provided resume text accurately and objectively.
                Respond ONLY with a valid JSON object matching this exact schema:
                {
                  "atsScore": <integer 0-100>,
                  "overallScore": <integer 0-100>,
                  "summary": "<concise 2-3 sentence assessment>",
                  "strengths": ["<strength 1>", "<strength 2>"],
                  "weaknesses": ["<weakness 1>", "<weakness 2>"],
                  "suggestions": ["<actionable suggestion 1>", "<actionable suggestion 2>"],
                  "keywordsDetected": ["<skill or keyword 1>", "<skill or keyword 2>"],
                  "improvedSummary": "<rewritten high-impact professional summary tailored to the resume>"
                }
                Do not invent experience that is not present in the resume.
                """;

        String userPrompt = "Target role: " + safeText(targetRole, "General Software / Tech Role")
                + "\n\nResume Text:\n" + truncate(resumeText, 12000);

        JsonNode root = aiProviderClient.generateStructuredJson(systemPrompt, userPrompt);
        return new ResumeAnalysisResult(
                clampScore(root.path("atsScore").asInt(65)),
                clampScore(root.path("overallScore").asInt(65)),
                root.path("summary").asText("Resume analysis completed."),
                readStringArray(root.path("strengths")),
                readStringArray(root.path("weaknesses")),
                readStringArray(root.path("suggestions")),
                readStringArray(root.path("keywordsDetected")),
                root.path("improvedSummary").asText("")
        );
    }

    public ResumeImprovementResult improveResume(String resumeText, String focusArea, String targetRole) {
        String systemPrompt = """
                You are an executive resume writer. Provide concrete, truthful improvements based ONLY on the supplied resume.
                Respond ONLY with a valid JSON object matching this exact schema:
                {
                  "rewrittenSummary": "<stronger professional summary>",
                  "bulletImprovements": [
                    { "original": "<weak or generic area>", "improved": "<quantified impact bullet>" }
                  ],
                  "atsKeywordsToAdd": ["<keyword 1>", "<keyword 2>"],
                  "formattingAdvice": ["<advice 1>", "<advice 2>"]
                }
                """;

        String userPrompt = "Target role: " + safeText(targetRole, "Software Engineer")
                + "\nFocus area: " + safeText(focusArea, "Overall impact & ATS optimization")
                + "\n\nResume Text:\n" + truncate(resumeText, 12000);

        JsonNode root = aiProviderClient.generateStructuredJson(systemPrompt, userPrompt);
        List<BulletImprovement> bullets = new ArrayList<>();
        JsonNode bulletNode = root.path("bulletImprovements");
        if (bulletNode.isArray()) {
            for (JsonNode b : bulletNode) {
                bullets.add(new BulletImprovement(
                        b.path("original").asText(""),
                        b.path("improved").asText("")
                ));
            }
        }
        return new ResumeImprovementResult(
                root.path("rewrittenSummary").asText(""),
                bullets,
                readStringArray(root.path("atsKeywordsToAdd")),
                readStringArray(root.path("formattingAdvice"))
        );
    }

    public JobAnalysisResult analyzeJobDescription(String title, String company, String description) {
        String systemPrompt = """
                You are a technical talent intelligence analyst. Extract structured requirements and skills from the job posting.
                Respond ONLY with a valid JSON object matching this exact schema:
                {
                  "aiSummary": "<2 sentence summary of the role>",
                  "experienceLevel": "<JUNIOR | MID | SENIOR | LEAD>",
                  "requirements": ["<key requirement 1>", "<key requirement 2>"],
                  "extractedSkills": ["<skill 1>", "<skill 2>"]
                }
                """;

        String userPrompt = "Job Title: " + title
                + "\nCompany: " + company
                + "\n\nJob Description:\n" + truncate(description, 10000);

        JsonNode root = aiProviderClient.generateStructuredJson(systemPrompt, userPrompt);
        return new JobAnalysisResult(
                root.path("aiSummary").asText(""),
                root.path("experienceLevel").asText("MID"),
                readStringArray(root.path("requirements")),
                readStringArray(root.path("extractedSkills"))
        );
    }

    public JobMatchResult matchResumeToJob(String resumeText, String jobTitle, String company, String jobDescription) {
        String systemPrompt = """
                You are an AI recruiting matcher. Compare the candidate's resume text against the job description objectively.
                Respond ONLY with a valid JSON object matching this exact schema:
                {
                  "matchScore": <integer 0-100>,
                  "matchedSkills": ["<matched skill 1>"],
                  "missingSkills": ["<missing skill 1>"],
                  "strengths": ["<why candidate fits>"],
                  "recommendations": ["<how to bridge gaps or tailor application>"],
                  "aiFeedback": "<concise 2-3 sentence hiring manager perspective>"
                }
                """;

        String userPrompt = "Job Title: " + jobTitle
                + "\nCompany: " + company
                + "\n\nJob Description:\n" + truncate(jobDescription, 6000)
                + "\n\nCandidate Resume:\n" + truncate(resumeText, 8000);

        JsonNode root = aiProviderClient.generateStructuredJson(systemPrompt, userPrompt);
        return new JobMatchResult(
                clampScore(root.path("matchScore").asInt(50)),
                readStringArray(root.path("matchedSkills")),
                readStringArray(root.path("missingSkills")),
                readStringArray(root.path("strengths")),
                readStringArray(root.path("recommendations")),
                root.path("aiFeedback").asText("")
        );
    }

    public List<SkillGapItem> analyzeSkillGaps(String targetRole, String resumeText, List<String> userSkills, String jobDescription) {
        String systemPrompt = """
                You are a career development strategist. Identify concrete skill gaps between the candidate's current skills/resume and the target role or job description.
                Respond ONLY with a valid JSON object matching this exact schema:
                {
                  "gaps": [
                    {
                      "skillName": "<skill name>",
                      "currentLevel": "<NONE | BEGINNER | INTERMEDIATE>",
                      "requiredLevel": "<INTERMEDIATE | ADVANCED | EXPERT>",
                      "priority": "<HIGH | MEDIUM | LOW>",
                      "recommendation": "<concrete action or project to close the gap>"
                    }
                  ]
                }
                Return 4 to 8 prioritized skill gaps.
                """;

        String userPrompt = "Target Role: " + targetRole
                + "\nCurrent Profile Skills: " + String.join(", ", userSkills)
                + "\nJob Description (optional): " + safeText(truncate(jobDescription, 4000), "None provided")
                + "\nResume Excerpt (optional): " + safeText(truncate(resumeText, 5000), "None provided");

        JsonNode root = aiProviderClient.generateStructuredJson(systemPrompt, userPrompt);
        List<SkillGapItem> items = new ArrayList<>();
        JsonNode gaps = root.path("gaps");
        if (gaps.isArray()) {
            for (JsonNode g : gaps) {
                String name = g.path("skillName").asText("").trim();
                if (!name.isEmpty()) {
                    items.add(new SkillGapItem(
                            name,
                            normalizeLevel(g.path("currentLevel").asText("NONE")),
                            normalizeLevel(g.path("requiredLevel").asText("ADVANCED")),
                            normalizePriority(g.path("priority").asText("MEDIUM")),
                            g.path("recommendation").asText("")
                    ));
                }
            }
        }
        return items;
    }

    public RoadmapPlan generateLearningRoadmap(String targetRole, List<String> focusSkills, String background) {
        String systemPrompt = """
                You are a senior technical mentor. Design a practical, step-by-step learning roadmap.
                Respond ONLY with a valid JSON object matching this exact schema:
                {
                  "title": "<roadmap title>",
                  "description": "<2 sentence overview>",
                  "estimatedWeeks": <integer 1-52>,
                  "tasks": [
                    {
                      "title": "<actionable milestone title>",
                      "description": "<what to learn and build>",
                      "resourceType": "<COURSE | DOCUMENTATION | PROJECT | PRACTICE>",
                      "resourceUrl": "<official docs or reputable learning URL>",
                      "phaseOrder": <integer starting at 1>,
                      "estimatedHours": <integer 1-80>
                    }
                  ]
                }
                Provide 6 to 10 ordered tasks progressing from fundamentals to a portfolio project.
                """;

        String userPrompt = "Target Role: " + targetRole
                + "\nFocus Skills / Gaps: " + (focusSkills.isEmpty() ? "Core competencies for " + targetRole : String.join(", ", focusSkills))
                + "\nCandidate Background: " + safeText(truncate(background, 3000), "Software developer");

        JsonNode root = aiProviderClient.generateStructuredJson(systemPrompt, userPrompt);
        List<RoadmapTaskItem> tasks = new ArrayList<>();
        JsonNode taskNodes = root.path("tasks");
        int order = 1;
        if (taskNodes.isArray()) {
            for (JsonNode t : taskNodes) {
                String title = t.path("title").asText("").trim();
                if (!title.isEmpty()) {
                    tasks.add(new RoadmapTaskItem(
                            title,
                            t.path("description").asText(""),
                            t.path("resourceType").asText("PROJECT"),
                            t.path("resourceUrl").asText(""),
                            t.path("phaseOrder").asInt(order),
                            Math.max(1, t.path("estimatedHours").asInt(4))
                    ));
                    order++;
                }
            }
        }
        return new RoadmapPlan(
                root.path("title").asText(targetRole + " Mastery Roadmap"),
                root.path("description").asText("Personalized AI learning roadmap."),
                Math.max(1, root.path("estimatedWeeks").asInt(8)),
                tasks
        );
    }

    public List<GeneratedQuestion> generateInterviewQuestions(
            String targetRole, String interviewType, String difficulty, String resumeSummary, String jobDescription, int count) {
        String systemPrompt = """
                You are an experienced technical interviewer. Generate realistic, insightful interview questions tailored to the candidate and role.
                Respond ONLY with a valid JSON object matching this exact schema:
                {
                  "questions": [
                    {
                      "questionText": "<clear interview question>",
                      "topic": "<short topic tag>",
                      "expectedKeyPoints": "<key concepts a strong answer should cover>"
                    }
                  ]
                }
                """;

        String userPrompt = "Target Role: " + targetRole
                + "\nInterview Type: " + interviewType
                + "\nDifficulty: " + difficulty
                + "\nQuestion Count: " + count
                + "\nJob Context: " + safeText(truncate(jobDescription, 3000), "Standard industry expectations")
                + "\nCandidate Resume Context: " + safeText(truncate(resumeSummary, 3000), "Not provided");

        JsonNode root = aiProviderClient.generateStructuredJson(systemPrompt, userPrompt);
        List<GeneratedQuestion> questions = new ArrayList<>();
        JsonNode qNodes = root.path("questions");
        if (qNodes.isArray()) {
            for (JsonNode q : qNodes) {
                String text = q.path("questionText").asText("").trim();
                if (!text.isEmpty()) {
                    questions.add(new GeneratedQuestion(
                            text,
                            q.path("topic").asText("General"),
                            readTextValue(q.path("expectedKeyPoints"), "")
                    ));
                }
            }
        }
        return questions;
    }

    public AnswerEvaluation evaluateInterviewAnswer(
            String targetRole, String questionText, String expectedKeyPoints, String userAnswer) {
        String systemPrompt = """
                You are an empathetic yet rigorous technical interviewer evaluating a candidate's answer.
                Respond ONLY with a valid JSON object matching this exact schema:
                {
                  "score": <integer 0-100>,
                  "feedback": "<constructive 2-4 sentence evaluation>",
                  "strengths": ["<what was strong>"],
                  "improvements": ["<what was missing or could be sharper>"]
                }
                """;

        String userPrompt = "Target Role: " + targetRole
                + "\nQuestion: " + questionText
                + "\nExpected Key Points: " + safeText(expectedKeyPoints, "Clear reasoning, depth, examples")
                + "\nCandidate's Answer:\n" + truncate(userAnswer, 5000);

        JsonNode root = aiProviderClient.generateStructuredJson(systemPrompt, userPrompt);
        return new AnswerEvaluation(
                clampScore(root.path("score").asInt(60)),
                root.path("feedback").asText(""),
                readStringArray(root.path("strengths")),
                readStringArray(root.path("improvements"))
        );
    }

    public SessionSummary summarizeInterviewSession(String targetRole, List<String> qaSummaries, int averageScore) {
        String systemPrompt = """
                You are a hiring committee lead. Write an executive summary of the candidate's mock interview performance.
                Respond ONLY with a valid JSON object matching this exact schema:
                {
                  "overallScore": <integer 0-100>,
                  "overallFeedback": "<3-4 sentence final verdict, strengths, and next focus areas>"
                }
                """;

        String userPrompt = "Target Role: " + targetRole
                + "\nAverage Question Score: " + averageScore
                + "\nQuestion Breakdown:\n" + String.join("\n", qaSummaries);

        JsonNode root = aiProviderClient.generateStructuredJson(systemPrompt, userPrompt);
        return new SessionSummary(
                clampScore(root.path("overallScore").asInt(averageScore)),
                root.path("overallFeedback").asText("Interview session completed.")
        );
    }

    private String readTextValue(JsonNode node, String fallback) {
        if (node == null || node.isMissingNode() || node.isNull()) {
            return fallback;
        }
        if (node.isArray()) {
            List<String> parts = readStringArray(node);
            return parts.isEmpty() ? fallback : String.join("; ", parts);
        }
        String text = node.asText("").trim();
        return text.isEmpty() ? fallback : text;
    }

    private List<String> readStringArray(JsonNode node) {
        List<String> list = new ArrayList<>();
        if (node != null && node.isArray()) {
            for (JsonNode item : node) {
                String val = item.asText("").trim();
                if (!val.isEmpty()) {
                    list.add(val);
                }
            }
        } else if (node != null && node.isTextual()) {
            for (String part : node.asText("").split(",")) {
                String val = part.trim();
                if (!val.isEmpty()) {
                    list.add(val);
                }
            }
        }
        return list;
    }

    private int clampScore(int score) {
        return Math.max(0, Math.min(100, score));
    }

    private String normalizePriority(String priority) {
        String upper = priority == null ? "MEDIUM" : priority.trim().toUpperCase();
        return switch (upper) {
            case "HIGH", "MEDIUM", "LOW" -> upper;
            default -> "MEDIUM";
        };
    }

    private String normalizeLevel(String level) {
        String upper = level == null ? "INTERMEDIATE" : level.trim().toUpperCase();
        return switch (upper) {
            case "NONE", "BEGINNER", "INTERMEDIATE", "ADVANCED", "EXPERT" -> upper;
            default -> "INTERMEDIATE";
        };
    }

    private String safeText(String val, String fallback) {
        return (val == null || val.isBlank()) ? fallback : val.trim();
    }

    private String truncate(String val, int maxLen) {
        if (val == null) {
            return "";
        }
        return val.length() <= maxLen ? val : val.substring(0, maxLen);
    }

    public record ResumeAnalysisResult(
            int atsScore,
            int overallScore,
            String summary,
            List<String> strengths,
            List<String> weaknesses,
            List<String> suggestions,
            List<String> keywordsDetected,
            String improvedSummary
    ) {
    }

    public record BulletImprovement(String original, String improved) {
    }

    public record ResumeImprovementResult(
            String rewrittenSummary,
            List<BulletImprovement> bulletImprovements,
            List<String> atsKeywordsToAdd,
            List<String> formattingAdvice
    ) {
    }

    public record JobAnalysisResult(
            String aiSummary,
            String experienceLevel,
            List<String> requirements,
            List<String> extractedSkills
    ) {
    }

    public record JobMatchResult(
            int matchScore,
            List<String> matchedSkills,
            List<String> missingSkills,
            List<String> strengths,
            List<String> recommendations,
            String aiFeedback
    ) {
    }

    public record SkillGapItem(
            String skillName,
            String currentLevel,
            String requiredLevel,
            String priority,
            String recommendation
    ) {
    }

    public record RoadmapTaskItem(
            String title,
            String description,
            String resourceType,
            String resourceUrl,
            int phaseOrder,
            int estimatedHours
    ) {
    }

    public record RoadmapPlan(
            String title,
            String description,
            int estimatedWeeks,
            List<RoadmapTaskItem> tasks
    ) {
    }

    public record GeneratedQuestion(
            String questionText,
            String topic,
            String expectedKeyPoints
    ) {
    }

    public record AnswerEvaluation(
            int score,
            String feedback,
            List<String> strengths,
            List<String> improvements
    ) {
    }

    public record SessionSummary(
            int overallScore,
            String overallFeedback
    ) {
    }
}
