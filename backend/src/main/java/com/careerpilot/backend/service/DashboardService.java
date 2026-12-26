package com.careerpilot.backend.service;

import com.careerpilot.backend.dto.dashboard.DashboardDto;
import com.careerpilot.backend.entity.*;
import com.careerpilot.backend.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

@Service
public class DashboardService {

    private static final DateTimeFormatter DATE_FMT = DateTimeFormatter.ofPattern("MMM dd");

    private final ResumeRepository resumeRepository;
    private final ResumeAnalysisRepository resumeAnalysisRepository;
    private final JobRepository jobRepository;
    private final JobMatchRepository jobMatchRepository;
    private final SkillGapRepository skillGapRepository;
    private final LearningRoadmapRepository roadmapRepository;
    private final LearningTaskRepository taskRepository;
    private final InterviewSessionRepository interviewSessionRepository;
    private final JobApplicationService jobApplicationService;

    public DashboardService(
            ResumeRepository resumeRepository,
            ResumeAnalysisRepository resumeAnalysisRepository,
            JobRepository jobRepository,
            JobMatchRepository jobMatchRepository,
            SkillGapRepository skillGapRepository,
            LearningRoadmapRepository roadmapRepository,
            LearningTaskRepository taskRepository,
            InterviewSessionRepository interviewSessionRepository,
            JobApplicationService jobApplicationService) {
        this.resumeRepository = resumeRepository;
        this.resumeAnalysisRepository = resumeAnalysisRepository;
        this.jobRepository = jobRepository;
        this.jobMatchRepository = jobMatchRepository;
        this.skillGapRepository = skillGapRepository;
        this.roadmapRepository = roadmapRepository;
        this.taskRepository = taskRepository;
        this.interviewSessionRepository = interviewSessionRepository;
        this.jobApplicationService = jobApplicationService;
    }

    @Transactional(readOnly = true)
    public DashboardDto getDashboardStats(Long userId) {
        long resumeCount = resumeRepository.countByUserId(userId);
        List<ResumeAnalysis> analyses = resumeAnalysisRepository.findByUserIdOrderByCreatedAtDesc(userId);
        Integer latestAtsScore = analyses.isEmpty() ? null : analyses.get(0).getAtsScore();

        long jobCount = jobRepository.countByUserId(userId);
        List<JobMatch> matches = jobMatchRepository.findByUserIdOrderByCreatedAtDesc(userId);
        Double avgMatch = matches.isEmpty() ? null
                : Math.round(matches.stream().mapToInt(JobMatch::getMatchScore).average().orElse(0) * 10.0) / 10.0;

        long openGaps = skillGapRepository.countByUserIdAndStatus(userId, "OPEN");
        long resolvedGaps = skillGapRepository.countByUserIdAndStatus(userId, "RESOLVED");

        List<LearningRoadmap> roadmaps = roadmapRepository.findByUserIdOrderByCreatedAtDesc(userId);
        double avgRoadmapProgress = roadmaps.isEmpty() ? 0.0
                : Math.round(roadmaps.stream().mapToInt(LearningRoadmap::getProgressPercentage).average().orElse(0) * 10.0) / 10.0;
        long completedTasks = taskRepository.countByUserIdAndCompletedTrue(userId);
        long totalTasks = taskRepository.countByUserId(userId);

        List<InterviewSession> interviews = interviewSessionRepository.findByUserIdOrderByCreatedAtDesc(userId);
        List<InterviewSession> scoredInterviews = interviews.stream()
                .filter(s -> s.getOverallScore() != null)
                .toList();
        Double avgInterviewScore = scoredInterviews.isEmpty() ? null
                : Math.round(scoredInterviews.stream().mapToInt(InterviewSession::getOverallScore).average().orElse(0) * 10.0) / 10.0;

        var appAnalytics = jobApplicationService.getAnalytics(userId);

        List<DashboardDto.ScorePoint> atsTrend = new ArrayList<>();
        List<ResumeAnalysis> recentAnalyses = analyses.stream().limit(8).toList();
        for (ResumeAnalysis a : recentAnalyses) {
            atsTrend.add(new DashboardDto.ScorePoint(
                    a.getResume().getTitle(),
                    a.getAtsScore(),
                    a.getCreatedAt() != null ? a.getCreatedAt().format(DATE_FMT) : ""
            ));
        }
        Collections.reverse(atsTrend);

        List<DashboardDto.ScorePoint> matchTrend = new ArrayList<>();
        List<JobMatch> recentMatches = matches.stream().limit(8).toList();
        for (JobMatch m : recentMatches) {
            matchTrend.add(new DashboardDto.ScorePoint(
                    m.getJob().getCompany() + " - " + m.getJob().getTitle(),
                    m.getMatchScore(),
                    m.getCreatedAt() != null ? m.getCreatedAt().format(DATE_FMT) : ""
            ));
        }
        Collections.reverse(matchTrend);

        List<DashboardDto.ScorePoint> interviewTrend = new ArrayList<>();
        List<InterviewSession> recentScored = scoredInterviews.stream().limit(8).toList();
        for (InterviewSession s : recentScored) {
            interviewTrend.add(new DashboardDto.ScorePoint(
                    s.getTargetRole(),
                    s.getOverallScore(),
                    s.getCreatedAt() != null ? s.getCreatedAt().format(DATE_FMT) : ""
            ));
        }
        Collections.reverse(interviewTrend);

        return new DashboardDto(
                resumeCount,
                latestAtsScore,
                jobCount,
                matches.size(),
                avgMatch,
                openGaps,
                resolvedGaps,
                roadmaps.size(),
                avgRoadmapProgress,
                completedTasks,
                totalTasks,
                interviews.size(),
                avgInterviewScore,
                appAnalytics.totalApplications(),
                appAnalytics.statusBreakdown(),
                atsTrend,
                matchTrend,
                interviewTrend
        );
    }
}
