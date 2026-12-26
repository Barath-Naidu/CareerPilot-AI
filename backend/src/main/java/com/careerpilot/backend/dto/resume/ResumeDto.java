package com.careerpilot.backend.dto.resume;

import java.time.LocalDateTime;

public record ResumeDto(
        Long id,
        String title,
        String originalFileName,
        Long fileSize,
        String contentType,
        String extractedText,
        boolean primary,
        LocalDateTime uploadedAt,
        LocalDateTime updatedAt,
        ResumeAnalysisDto latestAnalysis
) {
}
