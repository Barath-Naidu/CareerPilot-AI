package com.careerpilot.backend.dto.dashboard;

import java.util.List;
import java.util.Map;

public record DashboardDto(
        long resumeCount,
        Integer latestAtsScore,
        long jobCount,
        long matchCount,
        Double averageMatchScore,
        long openSkillGapsCount,
        long resolvedSkillGapsCount,
        long roadmapCount,
        double averageRoadmapProgress,
        long completedTasksCount,
        long totalTasksCount,
        long interviewCount,
        Double averageInterviewScore,
        long applicationCount,
        Map<String, Long> applicationStatusBreakdown,
        List<ScorePoint> atsScoreTrend,
        List<ScorePoint> matchScoreTrend,
        List<ScorePoint> interviewScoreTrend
) {
    public record ScorePoint(
            String label,
            Integer score,
            String date
    ) {
    }
}
