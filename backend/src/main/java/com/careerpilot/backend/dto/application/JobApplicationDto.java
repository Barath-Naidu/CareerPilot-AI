package com.careerpilot.backend.dto.application;

import jakarta.validation.constraints.NotBlank;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.Map;

public record JobApplicationDto(
        Long id,
        Long jobId,
        String company,
        String roleTitle,
        String location,
        String salaryRange,
        String jobUrl,
        String status,
        LocalDate appliedDate,
        LocalDate followUpDate,
        String notes,
        LocalDateTime createdAt,
        LocalDateTime updatedAt
) {
    public record CreateOrUpdateRequest(
            Long jobId,
            @NotBlank(message = "Company is required") String company,
            @NotBlank(message = "Role title is required") String roleTitle,
            String location,
            String salaryRange,
            String jobUrl,
            String status,
            LocalDate appliedDate,
            LocalDate followUpDate,
            String notes
    ) {
    }

    public record StatusUpdateRequest(
            @NotBlank(message = "Status is required") String status
    ) {
    }

    public record AnalyticsDto(
            long totalApplications,
            Map<String, Long> statusBreakdown,
            double responseRate,
            double interviewRate,
            double offerRate
    ) {
    }
}
