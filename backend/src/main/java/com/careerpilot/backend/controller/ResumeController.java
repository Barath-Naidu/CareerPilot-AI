package com.careerpilot.backend.controller;

import com.careerpilot.backend.dto.resume.ResumeAnalysisDto;
import com.careerpilot.backend.dto.resume.ResumeAnalyzeRequest;
import com.careerpilot.backend.dto.resume.ResumeDto;
import com.careerpilot.backend.dto.resume.ResumeImproveRequest;
import com.careerpilot.backend.security.SecurityUtils;
import com.careerpilot.backend.service.ResumeService;
import com.careerpilot.backend.service.ai.AiCareerService;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/resumes")
public class ResumeController {

    private final ResumeService resumeService;
    private final SecurityUtils securityUtils;

    public ResumeController(ResumeService resumeService, SecurityUtils securityUtils) {
        this.resumeService = resumeService;
        this.securityUtils = securityUtils;
    }

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ResumeDto> uploadResume(
            @RequestParam("file") MultipartFile file,
            @RequestParam(value = "title", required = false) String title,
            @RequestParam(value = "makePrimary", defaultValue = "false") boolean makePrimary) {
        ResumeDto created = resumeService.uploadResume(securityUtils.getCurrentUserId(), file, title, makePrimary);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @GetMapping
    public ResponseEntity<List<ResumeDto>> listResumes() {
        return ResponseEntity.ok(resumeService.listResumes(securityUtils.getCurrentUserId()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ResumeDto> getResume(@PathVariable Long id) {
        return ResponseEntity.ok(resumeService.getResume(securityUtils.getCurrentUserId(), id));
    }

    @PatchMapping("/{id}/primary")
    public ResponseEntity<ResumeDto> setPrimary(@PathVariable Long id) {
        return ResponseEntity.ok(resumeService.setPrimary(securityUtils.getCurrentUserId(), id));
    }

    @GetMapping("/{id}/download")
    public ResponseEntity<Resource> downloadResume(@PathVariable Long id) {
        Long userId = securityUtils.getCurrentUserId();
        ResumeDto meta = resumeService.getResume(userId, id);
        Resource resource = resumeService.loadResumeFile(userId, id);
        return ResponseEntity.ok()
                .contentType(MediaType.APPLICATION_PDF)
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + meta.originalFileName() + "\"")
                .body(resource);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, String>> deleteResume(@PathVariable Long id) {
        resumeService.deleteResume(securityUtils.getCurrentUserId(), id);
        return ResponseEntity.ok(Map.of("message", "Resume deleted successfully"));
    }

    @PostMapping("/{id}/analyze")
    public ResponseEntity<ResumeAnalysisDto> analyzeResume(
            @PathVariable Long id,
            @RequestBody(required = false) ResumeAnalyzeRequest request) {
        String targetRole = request != null ? request.targetRole() : null;
        return ResponseEntity.ok(resumeService.analyzeResume(securityUtils.getCurrentUserId(), id, targetRole));
    }

    @PostMapping("/{id}/improve")
    public ResponseEntity<AiCareerService.ResumeImprovementResult> improveResume(
            @PathVariable Long id,
            @RequestBody(required = false) ResumeImproveRequest request) {
        String targetRole = request != null ? request.targetRole() : null;
        String focusArea = request != null ? request.focusArea() : null;
        return ResponseEntity.ok(resumeService.improveResume(securityUtils.getCurrentUserId(), id, targetRole, focusArea));
    }

    @GetMapping("/{id}/analyses")
    public ResponseEntity<List<ResumeAnalysisDto>> listAnalyses(@PathVariable Long id) {
        return ResponseEntity.ok(resumeService.listAnalysesForResume(securityUtils.getCurrentUserId(), id));
    }
}
