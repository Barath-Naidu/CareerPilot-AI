package com.careerpilot.backend.controller;

import com.careerpilot.backend.service.ai.AiCareerService;
import com.careerpilot.backend.service.ai.OllamaClient;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/ai")
public class AiController {

    private final AiCareerService aiCareerService;

    public AiController(AiCareerService aiCareerService) {
        this.aiCareerService = aiCareerService;
    }

    @GetMapping("/status")
    public ResponseEntity<OllamaClient.OllamaStatus> getAiStatus() {
        return ResponseEntity.ok(aiCareerService.getStatus());
    }
}
