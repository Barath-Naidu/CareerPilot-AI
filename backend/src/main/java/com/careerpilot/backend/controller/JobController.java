package com.careerpilot.backend.controller;

import com.careerpilot.backend.dto.job.JobCreateRequest;
import com.careerpilot.backend.dto.job.JobDto;
import com.careerpilot.backend.dto.job.JobMatchDto;
import com.careerpilot.backend.dto.job.JobMatchRequest;
import com.careerpilot.backend.security.SecurityUtils;
import com.careerpilot.backend.service.JobService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/jobs")
public class JobController {

    private final JobService jobService;
    private final SecurityUtils securityUtils;

    public JobController(JobService jobService, SecurityUtils securityUtils) {
        this.jobService = jobService;
        this.securityUtils = securityUtils;
    }

    @PostMapping
    public ResponseEntity<JobDto> createJob(@Valid @RequestBody JobCreateRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(jobService.createJob(securityUtils.getCurrentUserId(), request));
    }

    @GetMapping
    public ResponseEntity<List<JobDto>> listJobs() {
        return ResponseEntity.ok(jobService.listJobs(securityUtils.getCurrentUserId()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<JobDto> getJob(@PathVariable Long id) {
        return ResponseEntity.ok(jobService.getJob(securityUtils.getCurrentUserId(), id));
    }

    @PostMapping("/{id}/analyze")
    public ResponseEntity<JobDto> analyzeJob(@PathVariable Long id) {
        return ResponseEntity.ok(jobService.analyzeJob(securityUtils.getCurrentUserId(), id));
    }

    @PostMapping("/{id}/match")
    public ResponseEntity<JobMatchDto> matchResume(
            @PathVariable Long id,
            @Valid @RequestBody JobMatchRequest request) {
        return ResponseEntity.ok(jobService.matchResume(securityUtils.getCurrentUserId(), id, request));
    }

    @GetMapping("/matches")
    public ResponseEntity<List<JobMatchDto>> listAllMatches() {
        return ResponseEntity.ok(jobService.listAllMatches(securityUtils.getCurrentUserId()));
    }

    @GetMapping("/{id}/matches")
    public ResponseEntity<List<JobMatchDto>> listMatchesForJob(@PathVariable Long id) {
        return ResponseEntity.ok(jobService.listMatchesForJob(securityUtils.getCurrentUserId(), id));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, String>> deleteJob(@PathVariable Long id) {
        jobService.deleteJob(securityUtils.getCurrentUserId(), id);
        return ResponseEntity.ok(Map.of("message", "Job deleted successfully"));
    }
}
