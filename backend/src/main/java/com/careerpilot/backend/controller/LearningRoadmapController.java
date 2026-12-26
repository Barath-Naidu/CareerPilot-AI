package com.careerpilot.backend.controller;

import com.careerpilot.backend.dto.roadmap.LearningRoadmapDto;
import com.careerpilot.backend.security.SecurityUtils;
import com.careerpilot.backend.service.LearningRoadmapService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/roadmaps")
public class LearningRoadmapController {

    private final LearningRoadmapService roadmapService;
    private final SecurityUtils securityUtils;

    public LearningRoadmapController(LearningRoadmapService roadmapService, SecurityUtils securityUtils) {
        this.roadmapService = roadmapService;
        this.securityUtils = securityUtils;
    }

    @PostMapping("/generate")
    public ResponseEntity<LearningRoadmapDto> generateRoadmap(
            @Valid @RequestBody LearningRoadmapDto.GenerateRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(roadmapService.generateRoadmap(securityUtils.getCurrentUserId(), request));
    }

    @GetMapping
    public ResponseEntity<List<LearningRoadmapDto>> listRoadmaps() {
        return ResponseEntity.ok(roadmapService.listRoadmaps(securityUtils.getCurrentUserId()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<LearningRoadmapDto> getRoadmap(@PathVariable Long id) {
        return ResponseEntity.ok(roadmapService.getRoadmap(securityUtils.getCurrentUserId(), id));
    }

    @PostMapping("/{id}/tasks")
    public ResponseEntity<LearningRoadmapDto.LearningTaskDto> addTask(
            @PathVariable Long id,
            @Valid @RequestBody LearningRoadmapDto.CreateTaskRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(roadmapService.addTask(securityUtils.getCurrentUserId(), id, request));
    }

    @PatchMapping("/tasks/{taskId}/toggle")
    public ResponseEntity<LearningRoadmapDto> toggleTask(
            @PathVariable Long taskId,
            @RequestBody(required = false) Map<String, Boolean> body) {
        Boolean completed = body != null ? body.get("completed") : null;
        return ResponseEntity.ok(roadmapService.toggleTaskCompletion(securityUtils.getCurrentUserId(), taskId, completed));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, String>> deleteRoadmap(@PathVariable Long id) {
        roadmapService.deleteRoadmap(securityUtils.getCurrentUserId(), id);
        return ResponseEntity.ok(Map.of("message", "Roadmap deleted successfully"));
    }
}
