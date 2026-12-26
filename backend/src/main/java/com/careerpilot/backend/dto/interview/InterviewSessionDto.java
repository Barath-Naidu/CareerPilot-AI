package com.careerpilot.backend.dto.interview;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import java.time.LocalDateTime;
import java.util.List;

public record InterviewSessionDto(
        Long id,
        Long jobId,
        String targetRole,
        String interviewType,
        String difficulty,
        String status,
        Integer overallScore,
        String overallFeedback,
        String modelUsed,
        LocalDateTime createdAt,
        LocalDateTime completedAt,
        List<InterviewQuestionDto> questions
) {
    public record InterviewQuestionDto(
            Long id,
            Integer questionOrder,
            String questionText,
            String topic,
            String expectedKeyPoints,
            String userAnswer,
            Integer score,
            String aiFeedback,
            List<String> strengths,
            List<String> improvements,
            LocalDateTime answeredAt
    ) {
    }

    public record StartRequest(
            @NotBlank(message = "Target role is required") String targetRole,
            String interviewType,
            String difficulty,
            Long jobId,
            Long resumeId,
            @Min(1) @Max(10) Integer questionCount
    ) {
    }

    public record SubmitAnswerRequest(
            @NotBlank(message = "Answer cannot be empty") String answer
    ) {
    }
}
