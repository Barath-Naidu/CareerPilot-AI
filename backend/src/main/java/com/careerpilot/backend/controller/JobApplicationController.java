package com.careerpilot.backend.controller;

import com.careerpilot.backend.dto.application.JobApplicationDto;
import com.careerpilot.backend.security.SecurityUtils;
import com.careerpilot.backend.service.JobApplicationService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/applications")
public class JobApplicationController {

    private final JobApplicationService applicationService;
    private final SecurityUtils securityUtils;

    public JobApplicationController(JobApplicationService applicationService, SecurityUtils securityUtils) {
        this.applicationService = applicationService;
        this.securityUtils = securityUtils;
    }

    @PostMapping
    public ResponseEntity<JobApplicationDto> create(
            @Valid @RequestBody JobApplicationDto.CreateOrUpdateRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(applicationService.createApplication(securityUtils.getCurrentUserId(), request));
    }

    @GetMapping
    public ResponseEntity<List<JobApplicationDto>> list(@RequestParam(required = false) String status) {
        return ResponseEntity.ok(applicationService.listApplications(securityUtils.getCurrentUserId(), status));
    }

    @GetMapping("/analytics")
    public ResponseEntity<JobApplicationDto.AnalyticsDto> analytics() {
        return ResponseEntity.ok(applicationService.getAnalytics(securityUtils.getCurrentUserId()));
    }

    @PutMapping("/{id}")
    public ResponseEntity<JobApplicationDto> update(
            @PathVariable Long id,
            @Valid @RequestBody JobApplicationDto.CreateOrUpdateRequest request) {
        return ResponseEntity.ok(applicationService.updateApplication(securityUtils.getCurrentUserId(), id, request));
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<JobApplicationDto> updateStatus(
            @PathVariable Long id,
            @Valid @RequestBody JobApplicationDto.StatusUpdateRequest request) {
        return ResponseEntity.ok(applicationService.updateStatus(securityUtils.getCurrentUserId(), id, request.status()));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, String>> delete(@PathVariable Long id) {
        applicationService.deleteApplication(securityUtils.getCurrentUserId(), id);
        return ResponseEntity.ok(Map.of("message", "Job application deleted successfully"));
    }
}
