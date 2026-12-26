package com.careerpilot.backend.service;

import com.careerpilot.backend.dto.job.JobCreateRequest;
import com.careerpilot.backend.dto.job.JobDto;
import com.careerpilot.backend.dto.job.JobMatchDto;
import com.careerpilot.backend.dto.job.JobMatchRequest;
import com.careerpilot.backend.entity.*;
import com.careerpilot.backend.exception.ResourceNotFoundException;
import com.careerpilot.backend.repository.*;
import com.careerpilot.backend.service.ai.AiCareerService;
import com.careerpilot.backend.util.JsonUtil;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class JobService {

    private final JobRepository jobRepository;
    private final JobMatchRepository jobMatchRepository;
    private final SkillGapRepository skillGapRepository;
    private final ResumeService resumeService;
    private final UserRepository userRepository;
    private final AiCareerService aiCareerService;
    private final JsonUtil jsonUtil;

    public JobService(
            JobRepository jobRepository,
            JobMatchRepository jobMatchRepository,
            SkillGapRepository skillGapRepository,
            ResumeService resumeService,
            UserRepository userRepository,
            AiCareerService aiCareerService,
            JsonUtil jsonUtil) {
        this.jobRepository = jobRepository;
        this.jobMatchRepository = jobMatchRepository;
        this.skillGapRepository = skillGapRepository;
        this.resumeService = resumeService;
        this.userRepository = userRepository;
        this.aiCareerService = aiCareerService;
        this.jsonUtil = jsonUtil;
    }

    @Transactional
    public JobDto createJob(Long userId, JobCreateRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        AiCareerService.JobAnalysisResult ai = null;
        if (request.analyzeWithAi()) {
            ai = aiCareerService.analyzeJobDescription(
                    request.title().trim(), request.company().trim(), request.description().trim());
        }

        Job job = new Job();
        job.setUser(user);
        job.setTitle(request.title().trim());
        job.setCompany(request.company().trim());
        job.setLocation(trimOrNull(request.location()));
        job.setEmploymentType(trimOrNull(request.employmentType()));
        job.setExperienceLevel(ai != null && request.experienceLevel() == null
                ? ai.experienceLevel()
                : trimOrNull(request.experienceLevel()));
        job.setDescription(request.description().trim());
        if (ai != null) {
            job.setAiSummary(ai.aiSummary());
            job.setRequirementsJson(jsonUtil.toJson(ai.requirements()));
            job.setExtractedSkillsJson(jsonUtil.toJson(ai.extractedSkills()));
        } else {
            job.setRequirementsJson("[]");
            job.setExtractedSkillsJson("[]");
        }

        return toDto(jobRepository.save(job));
    }

    @Transactional
    public JobDto analyzeJob(Long userId, Long jobId) {
        Job job = findOwnedJob(userId, jobId);
        AiCareerService.JobAnalysisResult ai = aiCareerService.analyzeJobDescription(
                job.getTitle(), job.getCompany(), job.getDescription());
        job.setAiSummary(ai.aiSummary());
        if (job.getExperienceLevel() == null || job.getExperienceLevel().isBlank()) {
            job.setExperienceLevel(ai.experienceLevel());
        }
        job.setRequirementsJson(jsonUtil.toJson(ai.requirements()));
        job.setExtractedSkillsJson(jsonUtil.toJson(ai.extractedSkills()));
        return toDto(jobRepository.save(job));
    }

    @Transactional(readOnly = true)
    public List<JobDto> listJobs(Long userId) {
        return jobRepository.findByUserIdOrderByCreatedAtDesc(userId)
                .stream()
                .map(this::toDto)
                .toList();
    }

    @Transactional(readOnly = true)
    public JobDto getJob(Long userId, Long jobId) {
        return toDto(findOwnedJob(userId, jobId));
    }

    @Transactional
    public void deleteJob(Long userId, Long jobId) {
        Job job = findOwnedJob(userId, jobId);
        jobMatchRepository.deleteByJobIdAndUserId(jobId, userId);
        skillGapRepository.deleteByJobIdAndUserId(jobId, userId);
        jobRepository.delete(job);
    }

    @Transactional
    public JobMatchDto matchResume(Long userId, Long jobId, JobMatchRequest request) {
        Job job = findOwnedJob(userId, jobId);
        Resume resume = resumeService.findOwnedResume(userId, request.resumeId());
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        AiCareerService.JobMatchResult ai = aiCareerService.matchResumeToJob(
                resume.getExtractedText(), job.getTitle(), job.getCompany(), job.getDescription());

        JobMatch match = new JobMatch();
        match.setUser(user);
        match.setJob(job);
        match.setResume(resume);
        match.setMatchScore(ai.matchScore());
        match.setMatchedSkillsJson(jsonUtil.toJson(ai.matchedSkills()));
        match.setMissingSkillsJson(jsonUtil.toJson(ai.missingSkills()));
        match.setStrengthsJson(jsonUtil.toJson(ai.strengths()));
        match.setRecommendationsJson(jsonUtil.toJson(ai.recommendations()));
        match.setAiFeedback(ai.aiFeedback());
        match.setModelUsed(aiCareerService.getModelName());

        JobMatch saved = jobMatchRepository.save(match);

        if (request.syncSkillGaps() && !ai.missingSkills().isEmpty()) {
            for (String missing : ai.missingSkills()) {
                SkillGap gap = new SkillGap();
                gap.setUser(user);
                gap.setJob(job);
                gap.setTargetRole(job.getTitle());
                gap.setSkillName(missing);
                gap.setCurrentLevel("NONE");
                gap.setRequiredLevel("INTERMEDIATE");
                gap.setPriority("HIGH");
                gap.setStatus("OPEN");
                gap.setRecommendation("Identified as missing for " + job.getTitle() + " at " + job.getCompany());
                skillGapRepository.save(gap);
            }
        }

        return toMatchDto(saved);
    }

    @Transactional(readOnly = true)
    public List<JobMatchDto> listAllMatches(Long userId) {
        return jobMatchRepository.findByUserIdOrderByCreatedAtDesc(userId)
                .stream()
                .map(this::toMatchDto)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<JobMatchDto> listMatchesForJob(Long userId, Long jobId) {
        findOwnedJob(userId, jobId);
        return jobMatchRepository.findByUserIdAndJobIdOrderByCreatedAtDesc(userId, jobId)
                .stream()
                .map(this::toMatchDto)
                .toList();
    }

    public Job findOwnedJob(Long userId, Long jobId) {
        return jobRepository.findByIdAndUserId(jobId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Job not found"));
    }

    private String trimOrNull(String s) {
        return (s == null || s.isBlank()) ? null : s.trim();
    }

    private JobDto toDto(Job job) {
        return new JobDto(
                job.getId(),
                job.getTitle(),
                job.getCompany(),
                job.getLocation(),
                job.getEmploymentType(),
                job.getExperienceLevel(),
                job.getDescription(),
                job.getAiSummary(),
                jsonUtil.toStringList(job.getRequirementsJson()),
                jsonUtil.toStringList(job.getExtractedSkillsJson()),
                job.getCreatedAt(),
                job.getUpdatedAt()
        );
    }

    public JobMatchDto toMatchDto(JobMatch m) {
        return new JobMatchDto(
                m.getId(),
                m.getJob().getId(),
                m.getJob().getTitle(),
                m.getJob().getCompany(),
                m.getResume().getId(),
                m.getResume().getTitle(),
                m.getMatchScore(),
                jsonUtil.toStringList(m.getMatchedSkillsJson()),
                jsonUtil.toStringList(m.getMissingSkillsJson()),
                jsonUtil.toStringList(m.getStrengthsJson()),
                jsonUtil.toStringList(m.getRecommendationsJson()),
                m.getAiFeedback(),
                m.getModelUsed(),
                m.getCreatedAt()
        );
    }
}
