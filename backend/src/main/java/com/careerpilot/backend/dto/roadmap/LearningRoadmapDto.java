package com.careerpilot.backend.dto.roadmap;

import jakarta.validation.constraints.NotBlank;
import java.time.LocalDateTime;
import java.util.List;

public record LearningRoadmapDto(
        Long id,
        String title,
        String targetRole,
        String description,
        Integer estimatedWeeks,
        Integer progressPercentage,
        boolean aiGenerated,
        String modelUsed,
        LocalDateTime createdAt,
        LocalDateTime updatedAt,
        List<LearningTaskDto> tasks
) {
    public record LearningTaskDto(
            Long id,
            Long roadmapId,
            String title,
            String description,
            String resourceUrl,
            String resourceType,
            Integer phaseOrder,
            Integer estimatedHours,
            boolean completed,
            LocalDateTime completedAt
    ) {
    }

    public record GenerateRequest(
            @NotBlank(message = "Target role is required") String targetRole,
            List<String> focusSkills,
            Long resumeId
    ) {
    }

    public record CreateTaskRequest(
            @NotBlank(message = "Task title is required") String title,
            String description,
            String resourceUrl,
            String resourceType,
            Integer phaseOrder,
            Integer estimatedHours
    ) {
    }
}
