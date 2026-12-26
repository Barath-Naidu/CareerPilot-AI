package com.careerpilot.backend.dto.job;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record JobCreateRequest(
        @NotBlank(message = "Job title is required")
        @Size(max = 180)
        String title,

        @NotBlank(message = "Company name is required")
        @Size(max = 160)
        String company,

        @Size(max = 120)
        String location,

        @Size(max = 60)
        String employmentType,

        @Size(max = 60)
        String experienceLevel,

        @NotBlank(message = "Job description is required")
        @Size(min = 20, message = "Job description must be at least 20 characters")
        String description,

        boolean analyzeWithAi
) {
}
