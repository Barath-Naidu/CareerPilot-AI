package com.careerpilot.backend.dto.resume;

import java.time.LocalDateTime;
import java.util.List;

public record ResumeAnalysisDto(
        Long id,
        Long resumeId,
        Integer atsScore,
        Integer overallScore,
        String summary,
        List<String> strengths,
        List<String> weaknesses,
        List<String> suggestions,
        List<String> keywordsDetected,
        String improvedSummary,
        String modelUsed,
        LocalDateTime createdAt
) {
}
