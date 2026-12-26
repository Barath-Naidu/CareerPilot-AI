package com.careerpilot.backend.dto.job;

import jakarta.validation.constraints.NotNull;

public record JobMatchRequest(
        @NotNull(message = "Resume ID is required")
        Long resumeId,
        boolean syncSkillGaps
) {
}
