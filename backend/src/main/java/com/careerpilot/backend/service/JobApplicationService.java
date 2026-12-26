package com.careerpilot.backend.service;

import com.careerpilot.backend.dto.application.JobApplicationDto;
import com.careerpilot.backend.entity.Job;
import com.careerpilot.backend.entity.JobApplication;
import com.careerpilot.backend.entity.User;
import com.careerpilot.backend.exception.BadRequestException;
import com.careerpilot.backend.exception.ResourceNotFoundException;
import com.careerpilot.backend.repository.JobApplicationRepository;
import com.careerpilot.backend.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;

@Service
public class JobApplicationService {

    private static final Set<String> VALID_STATUSES = Set.of(
            "SAVED", "APPLIED", "SCREENING", "INTERVIEW", "OFFER", "REJECTED"
    );

    private final JobApplicationRepository applicationRepository;
    private final UserRepository userRepository;
    private final JobService jobService;

    public JobApplicationService(
            JobApplicationRepository applicationRepository,
            UserRepository userRepository,
            JobService jobService) {
        this.applicationRepository = applicationRepository;
        this.userRepository = userRepository;
        this.jobService = jobService;
    }

    @Transactional
    public JobApplicationDto createApplication(Long userId, JobApplicationDto.CreateOrUpdateRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        Job job = request.jobId() != null ? jobService.findOwnedJob(userId, request.jobId()) : null;

        String status = normalizeStatus(request.status());
        JobApplication app = new JobApplication();
        app.setUser(user);
        app.setJob(job);
        applyFields(app, request, status);
        if ("APPLIED".equals(status) && app.getAppliedDate() == null) {
            app.setAppliedDate(LocalDate.now());
        }
        return toDto(applicationRepository.save(app));
    }

    @Transactional(readOnly = true)
    public List<JobApplicationDto> listApplications(Long userId, String status) {
        List<JobApplication> apps = (status != null && !status.isBlank())
                ? applicationRepository.findByUserIdAndStatusOrderByUpdatedAtDesc(userId, normalizeStatus(status))
                : applicationRepository.findByUserIdOrderByUpdatedAtDesc(userId);
        return apps.stream().map(this::toDto).toList();
    }

    @Transactional
    public JobApplicationDto updateApplication(
            Long userId, Long id, JobApplicationDto.CreateOrUpdateRequest request) {
        JobApplication app = findOwnedApplication(userId, id);
        Job job = request.jobId() != null ? jobService.findOwnedJob(userId, request.jobId()) : null;
        app.setJob(job);
        String status = request.status() != null ? normalizeStatus(request.status()) : app.getStatus();
        applyFields(app, request, status);
        return toDto(applicationRepository.save(app));
    }

    @Transactional
    public JobApplicationDto updateStatus(Long userId, Long id, String statusRaw) {
        JobApplication app = findOwnedApplication(userId, id);
        String status = normalizeStatus(statusRaw);
        app.setStatus(status);
        if ("APPLIED".equals(status) && app.getAppliedDate() == null) {
            app.setAppliedDate(LocalDate.now());
        }
        return toDto(applicationRepository.save(app));
    }

    @Transactional
    public void deleteApplication(Long userId, Long id) {
        JobApplication app = findOwnedApplication(userId, id);
        applicationRepository.delete(app);
    }

    @Transactional(readOnly = true)
    public JobApplicationDto.AnalyticsDto getAnalytics(Long userId) {
        List<JobApplication> all = applicationRepository.findByUserIdOrderByUpdatedAtDesc(userId);
        Map<String, Long> breakdown = new LinkedHashMap<>();
        for (String s : List.of("SAVED", "APPLIED", "SCREENING", "INTERVIEW", "OFFER", "REJECTED")) {
            breakdown.put(s, 0L);
        }
        for (JobApplication app : all) {
            breakdown.merge(app.getStatus(), 1L, Long::sum);
        }

        long submitted = all.stream()
                .filter(a -> !"SAVED".equals(a.getStatus()))
                .count();
        long responded = breakdown.get("SCREENING") + breakdown.get("INTERVIEW")
                + breakdown.get("OFFER") + breakdown.get("REJECTED");
        long interviewed = breakdown.get("INTERVIEW") + breakdown.get("OFFER");
        long offers = breakdown.get("OFFER");

        double responseRate = submitted == 0 ? 0.0 : Math.round((responded * 1000.0) / submitted) / 10.0;
        double interviewRate = submitted == 0 ? 0.0 : Math.round((interviewed * 1000.0) / submitted) / 10.0;
        double offerRate = submitted == 0 ? 0.0 : Math.round((offers * 1000.0) / submitted) / 10.0;

        return new JobApplicationDto.AnalyticsDto(all.size(), breakdown, responseRate, interviewRate, offerRate);
    }

    private void applyFields(JobApplication app, JobApplicationDto.CreateOrUpdateRequest req, String status) {
        app.setCompany(req.company().trim());
        app.setRoleTitle(req.roleTitle().trim());
        app.setLocation(req.location() != null ? req.location().trim() : null);
        app.setSalaryRange(req.salaryRange() != null ? req.salaryRange().trim() : null);
        app.setJobUrl(req.jobUrl() != null ? req.jobUrl().trim() : null);
        app.setStatus(status);
        app.setAppliedDate(req.appliedDate());
        app.setFollowUpDate(req.followUpDate());
        app.setNotes(req.notes());
    }

    private String normalizeStatus(String status) {
        if (status == null || status.isBlank()) {
            return "SAVED";
        }
        String upper = status.trim().toUpperCase();
        if (!VALID_STATUSES.contains(upper)) {
            throw new BadRequestException("Invalid status '" + status + "'. Allowed: " + VALID_STATUSES);
        }
        return upper;
    }

    private JobApplication findOwnedApplication(Long userId, Long id) {
        return applicationRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Job application not found"));
    }

    private JobApplicationDto toDto(JobApplication a) {
        return new JobApplicationDto(
                a.getId(),
                a.getJob() != null ? a.getJob().getId() : null,
                a.getCompany(),
                a.getRoleTitle(),
                a.getLocation(),
                a.getSalaryRange(),
                a.getJobUrl(),
                a.getStatus(),
                a.getAppliedDate(),
                a.getFollowUpDate(),
                a.getNotes(),
                a.getCreatedAt(),
                a.getUpdatedAt()
        );
    }
}
