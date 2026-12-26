package com.careerpilot.backend.service;

import com.careerpilot.backend.dto.skill.SkillGapAnalyzeRequest;
import com.careerpilot.backend.dto.skill.SkillGapDto;
import com.careerpilot.backend.entity.*;
import com.careerpilot.backend.exception.ResourceNotFoundException;
import com.careerpilot.backend.repository.*;
import com.careerpilot.backend.service.ai.AiCareerService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;

@Service
public class SkillGapService {

    private final SkillGapRepository skillGapRepository;
    private final UserSkillRepository userSkillRepository;
    private final UserRepository userRepository;
    private final ResumeService resumeService;
    private final JobService jobService;
    private final AiCareerService aiCareerService;

    public SkillGapService(
            SkillGapRepository skillGapRepository,
            UserSkillRepository userSkillRepository,
            UserRepository userRepository,
            ResumeService resumeService,
            JobService jobService,
            AiCareerService aiCareerService) {
        this.skillGapRepository = skillGapRepository;
        this.userSkillRepository = userSkillRepository;
        this.userRepository = userRepository;
        this.resumeService = resumeService;
        this.jobService = jobService;
        this.aiCareerService = aiCareerService;
    }

    @Transactional
    public List<SkillGapDto> analyzeGaps(Long userId, SkillGapAnalyzeRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        Job job = request.jobId() != null ? jobService.findOwnedJob(userId, request.jobId()) : null;
        Resume resume = request.resumeId() != null ? resumeService.findOwnedResume(userId, request.resumeId()) : null;

        List<String> userSkills = userSkillRepository.findByUserIdOrderByCreatedAtDesc(userId)
                .stream()
                .map(us -> us.getSkill().getName() + " (" + us.getProficiencyLevel() + ")")
                .toList();

        List<AiCareerService.SkillGapItem> aiGaps = aiCareerService.analyzeSkillGaps(
                request.targetRole().trim(),
                resume != null ? resume.getExtractedText() : "",
                userSkills,
                job != null ? job.getDescription() : ""
        );

        List<SkillGap> saved = new ArrayList<>();
        for (AiCareerService.SkillGapItem item : aiGaps) {
            SkillGap gap = new SkillGap();
            gap.setUser(user);
            gap.setJob(job);
            gap.setTargetRole(request.targetRole().trim());
            gap.setSkillName(item.skillName());
            gap.setCurrentLevel(item.currentLevel());
            gap.setRequiredLevel(item.requiredLevel());
            gap.setPriority(item.priority());
            gap.setStatus("OPEN");
            gap.setRecommendation(item.recommendation());
            saved.add(skillGapRepository.save(gap));
        }

        return saved.stream().map(this::toDto).toList();
    }

    @Transactional
    public SkillGapDto createGap(Long userId, SkillGapDto.CreateRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        SkillGap gap = new SkillGap();
        gap.setUser(user);
        gap.setSkillName(request.skillName().trim());
        gap.setTargetRole(request.targetRole() != null ? request.targetRole().trim() : "General");
        gap.setCurrentLevel(request.currentLevel() != null ? request.currentLevel().toUpperCase() : "BEGINNER");
        gap.setRequiredLevel(request.requiredLevel() != null ? request.requiredLevel().toUpperCase() : "ADVANCED");
        gap.setPriority(request.priority() != null ? request.priority().toUpperCase() : "MEDIUM");
        gap.setStatus("OPEN");
        gap.setRecommendation(request.recommendation());

        return toDto(skillGapRepository.save(gap));
    }

    @Transactional(readOnly = true)
    public List<SkillGapDto> listGaps(Long userId, String status) {
        List<SkillGap> gaps = (status != null && !status.isBlank())
                ? skillGapRepository.findByUserIdAndStatusOrderByCreatedAtDesc(userId, status.toUpperCase())
                : skillGapRepository.findByUserIdOrderByCreatedAtDesc(userId);
        return gaps.stream().map(this::toDto).toList();
    }

    @Transactional
    public SkillGapDto updateGap(Long userId, Long gapId, SkillGapDto.UpdateRequest request) {
        SkillGap gap = skillGapRepository.findByIdAndUserId(gapId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Skill gap not found"));

        if (request.status() != null && !request.status().isBlank()) {
            gap.setStatus(request.status().toUpperCase());
        }
        if (request.priority() != null && !request.priority().isBlank()) {
            gap.setPriority(request.priority().toUpperCase());
        }
        if (request.currentLevel() != null && !request.currentLevel().isBlank()) {
            gap.setCurrentLevel(request.currentLevel().toUpperCase());
        }
        if (request.recommendation() != null) {
            gap.setRecommendation(request.recommendation());
        }
        return toDto(skillGapRepository.save(gap));
    }

    @Transactional
    public void deleteGap(Long userId, Long gapId) {
        SkillGap gap = skillGapRepository.findByIdAndUserId(gapId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Skill gap not found"));
        skillGapRepository.delete(gap);
    }

    private SkillGapDto toDto(SkillGap g) {
        return new SkillGapDto(
                g.getId(),
                g.getJob() != null ? g.getJob().getId() : null,
                g.getTargetRole(),
                g.getSkillName(),
                g.getCurrentLevel(),
                g.getRequiredLevel(),
                g.getPriority(),
                g.getStatus(),
                g.getRecommendation(),
                g.getCreatedAt(),
                g.getUpdatedAt()
        );
    }
}
