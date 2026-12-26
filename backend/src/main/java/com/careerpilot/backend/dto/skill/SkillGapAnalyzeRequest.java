package com.careerpilot.backend.dto.skill;

import jakarta.validation.constraints.NotBlank;

public record SkillGapAnalyzeRequest(
        @NotBlank(message = "Target role is required")
        String targetRole,
        Long jobId,
        Long resumeId
) {
}
