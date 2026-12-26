package com.careerpilot.backend.dto.skill;

import jakarta.validation.constraints.NotBlank;
import java.time.LocalDateTime;

public record SkillGapDto(
        Long id,
        Long jobId,
        String targetRole,
        String skillName,
        String currentLevel,
        String requiredLevel,
        String priority,
        String status,
        String recommendation,
        LocalDateTime createdAt,
        LocalDateTime updatedAt
) {
    public record CreateRequest(
            @NotBlank(message = "Skill name is required") String skillName,
            String targetRole,
            String currentLevel,
            String requiredLevel,
            String priority,
            String recommendation
    ) {
    }

    public record UpdateRequest(
            String status,
            String priority,
            String currentLevel,
            String recommendation
    ) {
    }
}
