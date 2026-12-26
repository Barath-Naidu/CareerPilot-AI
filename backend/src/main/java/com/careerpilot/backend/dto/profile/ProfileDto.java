package com.careerpilot.backend.dto.profile;

import jakarta.validation.constraints.NotBlank;
import java.time.LocalDateTime;
import java.util.List;

public record ProfileDto(
        Long userId,
        String fullName,
        String email,
        String headline,
        String summary,
        String location,
        String phone,
        String linkedinUrl,
        String githubUrl,
        String portfolioUrl,
        Integer yearsOfExperience,
        String targetRole,
        String targetSalary,
        List<EducationItem> education,
        List<ExperienceItem> experience,
        List<UserSkillDto> skills,
        LocalDateTime updatedAt
) {
    public record EducationItem(
            String id,
            String institution,
            String degree,
            String fieldOfStudy,
            String startYear,
            String endYear,
            String grade
    ) {
    }

    public record ExperienceItem(
            String id,
            String company,
            String title,
            String location,
            String startDate,
            String endDate,
            boolean current,
            String description
    ) {
    }

    public record UserSkillDto(
            Long id,
            Long skillId,
            String name,
            String category,
            String proficiencyLevel,
            Integer yearsExperience,
            boolean verified
    ) {
    }

    public record UpdateProfileRequest(
            String fullName,
            String headline,
            String summary,
            String location,
            String phone,
            String linkedinUrl,
            String githubUrl,
            String portfolioUrl,
            Integer yearsOfExperience,
            String targetRole,
            String targetSalary,
            List<EducationItem> education,
            List<ExperienceItem> experience
    ) {
    }

    public record AddSkillRequest(
            @NotBlank(message = "Skill name is required") String name,
            String category,
            String proficiencyLevel,
            Integer yearsExperience
    ) {
    }
}
