package com.careerpilot.backend.service;

import com.careerpilot.backend.dto.settings.SettingsDto;
import com.careerpilot.backend.entity.InterviewSession;
import com.careerpilot.backend.entity.Resume;
import com.careerpilot.backend.entity.User;
import com.careerpilot.backend.exception.BadRequestException;
import com.careerpilot.backend.exception.ResourceNotFoundException;
import com.careerpilot.backend.repository.*;
import com.careerpilot.backend.service.ai.AiProviderClient;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Paths;
import java.util.List;

@Service
public class SettingsService {

    private final UserRepository userRepository;
    private final UserProfileRepository userProfileRepository;
    private final UserSkillRepository userSkillRepository;
    private final ResumeRepository resumeRepository;
    private final ResumeAnalysisRepository resumeAnalysisRepository;
    private final JobMatchRepository jobMatchRepository;
    private final SkillGapRepository skillGapRepository;
    private final LearningTaskRepository learningTaskRepository;
    private final LearningRoadmapRepository learningRoadmapRepository;
    private final InterviewQuestionRepository interviewQuestionRepository;
    private final InterviewSessionRepository interviewSessionRepository;
    private final JobApplicationRepository jobApplicationRepository;
    private final JobRepository jobRepository;
    private final PasswordEncoder passwordEncoder;
    private final AiProviderClient aiProviderClient;
    private final AuthService authService;

    public SettingsService(
            UserRepository userRepository,
            UserProfileRepository userProfileRepository,
            UserSkillRepository userSkillRepository,
            ResumeRepository resumeRepository,
            ResumeAnalysisRepository resumeAnalysisRepository,
            JobMatchRepository jobMatchRepository,
            SkillGapRepository skillGapRepository,
            LearningTaskRepository learningTaskRepository,
            LearningRoadmapRepository learningRoadmapRepository,
            InterviewQuestionRepository interviewQuestionRepository,
            InterviewSessionRepository interviewSessionRepository,
            JobApplicationRepository jobApplicationRepository,
            JobRepository jobRepository,
            PasswordEncoder passwordEncoder,
            AiProviderClient aiProviderClient,
            AuthService authService) {
        this.userRepository = userRepository;
        this.userProfileRepository = userProfileRepository;
        this.userSkillRepository = userSkillRepository;
        this.resumeRepository = resumeRepository;
        this.resumeAnalysisRepository = resumeAnalysisRepository;
        this.jobMatchRepository = jobMatchRepository;
        this.skillGapRepository = skillGapRepository;
        this.learningTaskRepository = learningTaskRepository;
        this.learningRoadmapRepository = learningRoadmapRepository;
        this.interviewQuestionRepository = interviewQuestionRepository;
        this.interviewSessionRepository = interviewSessionRepository;
        this.jobApplicationRepository = jobApplicationRepository;
        this.jobRepository = jobRepository;
        this.passwordEncoder = passwordEncoder;
        this.aiProviderClient = aiProviderClient;
        this.authService = authService;
    }

    @Transactional(readOnly = true)
    public SettingsDto getSettings(Long userId) {
        User user = findUser(userId);
        return toDto(user);
    }

    @Transactional
    public SettingsDto updatePreferences(Long userId, SettingsDto.UpdatePreferencesRequest request) {
        User user = findUser(userId);
        if (request.fullName() != null && !request.fullName().isBlank()) {
            user.setFullName(request.fullName().trim());
        }
        if (request.themePreference() != null && !request.themePreference().isBlank()) {
            String theme = request.themePreference().trim().toLowerCase();
            if (!theme.equals("light") && !theme.equals("dark") && !theme.equals("system")) {
                throw new BadRequestException("Invalid theme preference. Allowed: light, dark, system");
            }
            user.setThemePreference(theme);
        }
        if (request.emailNotifications() != null) {
            user.setEmailNotifications(request.emailNotifications());
        }
        return toDto(userRepository.save(user));
    }

    @Transactional
    public void changePassword(Long userId, SettingsDto.ChangePasswordRequest request) {
        User user = findUser(userId);
        if (!passwordEncoder.matches(request.currentPassword(), user.getPassword())) {
            throw new BadRequestException("Current password is incorrect");
        }
        user.setPassword(passwordEncoder.encode(request.newPassword()));
        userRepository.save(user);
    }

    @Transactional
    public void deleteAccount(Long userId, SettingsDto.DeleteAccountRequest request, String authHeader) {
        User user = findUser(userId);
        if (!passwordEncoder.matches(request.password(), user.getPassword())) {
            throw new BadRequestException("Password confirmation failed");
        }

        List<InterviewSession> sessions = interviewSessionRepository.findByUserIdOrderByCreatedAtDesc(userId);
        for (InterviewSession s : sessions) {
            interviewQuestionRepository.deleteBySessionId(s.getId());
        }
        interviewSessionRepository.deleteByUserId(userId);
        learningTaskRepository.deleteByUserId(userId);
        learningRoadmapRepository.deleteByUserId(userId);
        skillGapRepository.deleteByUserId(userId);
        jobMatchRepository.deleteByUserId(userId);
        jobApplicationRepository.deleteByUserId(userId);
        jobRepository.deleteByUserId(userId);
        resumeAnalysisRepository.deleteByUserId(userId);

        List<Resume> resumes = resumeRepository.findByUserIdOrderByUploadedAtDesc(userId);
        resumeRepository.deleteByUserId(userId);
        for (Resume r : resumes) {
            try {
                Files.deleteIfExists(Paths.get(r.getFilePath()));
            } catch (IOException ignored) {
            }
        }

        userSkillRepository.deleteByUserId(userId);
        userProfileRepository.deleteByUserId(userId);
        userRepository.delete(user);
        authService.logout(authHeader);
    }

    private User findUser(Long userId) {
        return userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
    }

    private SettingsDto toDto(User user) {
        return new SettingsDto(
                user.getFullName(),
                user.getEmail(),
                user.getThemePreference(),
                user.isEmailNotifications(),
                aiProviderClient.getBaseUrl(),
                aiProviderClient.getModel()
        );
    }
}
