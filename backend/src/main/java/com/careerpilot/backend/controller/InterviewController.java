package com.careerpilot.backend.controller;

import com.careerpilot.backend.dto.interview.InterviewSessionDto;
import com.careerpilot.backend.security.SecurityUtils;
import com.careerpilot.backend.service.InterviewService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/interviews")
public class InterviewController {

    private final InterviewService interviewService;
    private final SecurityUtils securityUtils;

    public InterviewController(InterviewService interviewService, SecurityUtils securityUtils) {
        this.interviewService = interviewService;
        this.securityUtils = securityUtils;
    }

    @PostMapping
    public ResponseEntity<InterviewSessionDto> startSession(
            @Valid @RequestBody InterviewSessionDto.StartRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(interviewService.startSession(securityUtils.getCurrentUserId(), request));
    }

    @GetMapping
    public ResponseEntity<List<InterviewSessionDto>> listSessions() {
        return ResponseEntity.ok(interviewService.listSessions(securityUtils.getCurrentUserId()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<InterviewSessionDto> getSession(@PathVariable Long id) {
        return ResponseEntity.ok(interviewService.getSession(securityUtils.getCurrentUserId(), id));
    }

    @PostMapping("/{sessionId}/questions/{questionId}/answer")
    public ResponseEntity<InterviewSessionDto.InterviewQuestionDto> submitAnswer(
            @PathVariable Long sessionId,
            @PathVariable Long questionId,
            @Valid @RequestBody InterviewSessionDto.SubmitAnswerRequest request) {
        return ResponseEntity.ok(interviewService.submitAnswer(
                securityUtils.getCurrentUserId(), sessionId, questionId, request));
    }

    @PostMapping("/{id}/complete")
    public ResponseEntity<InterviewSessionDto> completeSession(@PathVariable Long id) {
        return ResponseEntity.ok(interviewService.completeSession(securityUtils.getCurrentUserId(), id));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, String>> deleteSession(@PathVariable Long id) {
        interviewService.deleteSession(securityUtils.getCurrentUserId(), id);
        return ResponseEntity.ok(Map.of("message", "Interview session deleted successfully"));
    }
}
