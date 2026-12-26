package com.careerpilot.backend.dto.job;

import java.time.LocalDateTime;
import java.util.List;

public record JobDto(
        Long id,
        String title,
        String company,
        String location,
        String employmentType,
        String experienceLevel,
        String description,
        String aiSummary,
        List<String> requirements,
        List<String> extractedSkills,
        LocalDateTime createdAt,
        LocalDateTime updatedAt
) {
}
