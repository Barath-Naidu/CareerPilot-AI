package com.careerpilot.backend.controller;

import com.careerpilot.backend.dto.profile.ProfileDto;
import com.careerpilot.backend.security.SecurityUtils;
import com.careerpilot.backend.service.ProfileService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/profile")
public class ProfileController {

    private final ProfileService profileService;
    private final SecurityUtils securityUtils;

    public ProfileController(ProfileService profileService, SecurityUtils securityUtils) {
        this.profileService = profileService;
        this.securityUtils = securityUtils;
    }

    @GetMapping
    public ResponseEntity<ProfileDto> getProfile() {
        return ResponseEntity.ok(profileService.getProfile(securityUtils.getCurrentUserId()));
    }

    @PutMapping
    public ResponseEntity<ProfileDto> updateProfile(@RequestBody ProfileDto.UpdateProfileRequest request) {
        return ResponseEntity.ok(profileService.updateProfile(securityUtils.getCurrentUserId(), request));
    }

    @GetMapping("/skills")
    public ResponseEntity<List<ProfileDto.UserSkillDto>> listSkills() {
        return ResponseEntity.ok(profileService.listUserSkills(securityUtils.getCurrentUserId()));
    }

    @PostMapping("/skills")
    public ResponseEntity<ProfileDto.UserSkillDto> addSkill(@Valid @RequestBody ProfileDto.AddSkillRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(profileService.addUserSkill(securityUtils.getCurrentUserId(), request));
    }

    @DeleteMapping("/skills/{userSkillId}")
    public ResponseEntity<Map<String, String>> removeSkill(@PathVariable Long userSkillId) {
        profileService.removeUserSkill(securityUtils.getCurrentUserId(), userSkillId);
        return ResponseEntity.ok(Map.of("message", "Skill removed from profile"));
    }
}
