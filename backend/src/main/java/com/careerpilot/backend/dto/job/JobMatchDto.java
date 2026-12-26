package com.careerpilot.backend.dto.job;

import java.time.LocalDateTime;
import java.util.List;

public record JobMatchDto(
        Long id,
        Long jobId,
        String jobTitle,
        String company,
        Long resumeId,
        String resumeTitle,
        Integer matchScore,
        List<String> matchedSkills,
        List<String> missingSkills,
        List<String> strengths,
        List<String> recommendations,
        String aiFeedback,
        String modelUsed,
        LocalDateTime createdAt
) {
}
