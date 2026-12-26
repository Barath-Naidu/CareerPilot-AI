package com.careerpilot.backend.controller;

import com.careerpilot.backend.dto.skill.SkillGapAnalyzeRequest;
import com.careerpilot.backend.dto.skill.SkillGapDto;
import com.careerpilot.backend.security.SecurityUtils;
import com.careerpilot.backend.service.SkillGapService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/skill-gaps")
public class SkillGapController {

    private final SkillGapService skillGapService;
    private final SecurityUtils securityUtils;

    public SkillGapController(SkillGapService skillGapService, SecurityUtils securityUtils) {
        this.skillGapService = skillGapService;
        this.securityUtils = securityUtils;
    }

    @PostMapping("/analyze")
    public ResponseEntity<List<SkillGapDto>> analyzeGaps(@Valid @RequestBody SkillGapAnalyzeRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(skillGapService.analyzeGaps(securityUtils.getCurrentUserId(), request));
    }

    @PostMapping
    public ResponseEntity<SkillGapDto> createGap(@Valid @RequestBody SkillGapDto.CreateRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(skillGapService.createGap(securityUtils.getCurrentUserId(), request));
    }

    @GetMapping
    public ResponseEntity<List<SkillGapDto>> listGaps(@RequestParam(required = false) String status) {
        return ResponseEntity.ok(skillGapService.listGaps(securityUtils.getCurrentUserId(), status));
    }

    @PatchMapping("/{id}")
    public ResponseEntity<SkillGapDto> updateGap(
            @PathVariable Long id,
            @RequestBody SkillGapDto.UpdateRequest request) {
        return ResponseEntity.ok(skillGapService.updateGap(securityUtils.getCurrentUserId(), id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, String>> deleteGap(@PathVariable Long id) {
        skillGapService.deleteGap(securityUtils.getCurrentUserId(), id);
        return ResponseEntity.ok(Map.of("message", "Skill gap deleted successfully"));
    }
}
