package com.careerpilot.backend.service;

import com.careerpilot.backend.dto.roadmap.LearningRoadmapDto;
import com.careerpilot.backend.entity.*;
import com.careerpilot.backend.exception.ResourceNotFoundException;
import com.careerpilot.backend.repository.*;
import com.careerpilot.backend.service.ai.AiCareerService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Service
public class LearningRoadmapService {

    private final LearningRoadmapRepository roadmapRepository;
    private final LearningTaskRepository taskRepository;
    private final SkillGapRepository skillGapRepository;
    private final UserRepository userRepository;
    private final ResumeService resumeService;
    private final AiCareerService aiCareerService;

    public LearningRoadmapService(
            LearningRoadmapRepository roadmapRepository,
            LearningTaskRepository taskRepository,
            SkillGapRepository skillGapRepository,
            UserRepository userRepository,
            ResumeService resumeService,
            AiCareerService aiCareerService) {
        this.roadmapRepository = roadmapRepository;
        this.taskRepository = taskRepository;
        this.skillGapRepository = skillGapRepository;
        this.userRepository = userRepository;
        this.resumeService = resumeService;
        this.aiCareerService = aiCareerService;
    }

    @Transactional
    public LearningRoadmapDto generateRoadmap(Long userId, LearningRoadmapDto.GenerateRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        List<String> focusSkills = request.focusSkills() != null && !request.focusSkills().isEmpty()
                ? request.focusSkills()
                : skillGapRepository.findByUserIdAndStatusOrderByCreatedAtDesc(userId, "OPEN")
                        .stream().map(SkillGap::getSkillName).limit(8).toList();

        String background = "";
        if (request.resumeId() != null) {
            Resume resume = resumeService.findOwnedResume(userId, request.resumeId());
            background = resume.getExtractedText();
        }

        AiCareerService.RoadmapPlan plan = aiCareerService.generateLearningRoadmap(
                request.targetRole().trim(), focusSkills, background);

        LearningRoadmap roadmap = new LearningRoadmap();
        roadmap.setUser(user);
        roadmap.setTitle(plan.title());
        roadmap.setTargetRole(request.targetRole().trim());
        roadmap.setDescription(plan.description());
        roadmap.setEstimatedWeeks(plan.estimatedWeeks());
        roadmap.setProgressPercentage(0);
        roadmap.setAiGenerated(true);
        roadmap.setModelUsed(aiCareerService.getModelName());
        LearningRoadmap savedRoadmap = roadmapRepository.save(roadmap);

        List<LearningTask> savedTasks = new ArrayList<>();
        int idx = 1;
        for (AiCareerService.RoadmapTaskItem item : plan.tasks()) {
            LearningTask task = new LearningTask();
            task.setRoadmap(savedRoadmap);
            task.setUser(user);
            task.setTitle(item.title());
            task.setDescription(item.description());
            task.setResourceType(item.resourceType());
            task.setResourceUrl(item.resourceUrl());
            task.setPhaseOrder(item.phaseOrder() > 0 ? item.phaseOrder() : idx);
            task.setEstimatedHours(item.estimatedHours());
            task.setCompleted(false);
            savedTasks.add(taskRepository.save(task));
            idx++;
        }

        return toDto(savedRoadmap, savedTasks);
    }

    @Transactional(readOnly = true)
    public List<LearningRoadmapDto> listRoadmaps(Long userId) {
        return roadmapRepository.findByUserIdOrderByCreatedAtDesc(userId)
                .stream()
                .map(r -> toDto(r, taskRepository.findByRoadmapIdAndUserIdOrderByPhaseOrderAscIdAsc(r.getId(), userId)))
                .toList();
    }

    @Transactional(readOnly = true)
    public LearningRoadmapDto getRoadmap(Long userId, Long roadmapId) {
        LearningRoadmap roadmap = findOwnedRoadmap(userId, roadmapId);
        List<LearningTask> tasks = taskRepository.findByRoadmapIdAndUserIdOrderByPhaseOrderAscIdAsc(roadmapId, userId);
        return toDto(roadmap, tasks);
    }

    @Transactional
    public LearningRoadmapDto.LearningTaskDto addTask(
            Long userId, Long roadmapId, LearningRoadmapDto.CreateTaskRequest request) {
        LearningRoadmap roadmap = findOwnedRoadmap(userId, roadmapId);
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        long currentCount = taskRepository.countByRoadmapIdAndUserId(roadmapId, userId);

        LearningTask task = new LearningTask();
        task.setRoadmap(roadmap);
        task.setUser(user);
        task.setTitle(request.title().trim());
        task.setDescription(request.description());
        task.setResourceUrl(request.resourceUrl());
        task.setResourceType(request.resourceType() != null ? request.resourceType() : "PRACTICE");
        task.setPhaseOrder(request.phaseOrder() != null ? request.phaseOrder() : (int) currentCount + 1);
        task.setEstimatedHours(request.estimatedHours() != null ? request.estimatedHours() : 2);
        task.setCompleted(false);

        LearningTask saved = taskRepository.save(task);
        recalculateProgress(roadmap, userId);
        return toTaskDto(saved);
    }

    @Transactional
    public LearningRoadmapDto toggleTaskCompletion(Long userId, Long taskId, Boolean completed) {
        LearningTask task = taskRepository.findByIdAndUserId(taskId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Learning task not found"));

        boolean nextState = completed != null ? completed : !task.isCompleted();
        task.setCompleted(nextState);
        task.setCompletedAt(nextState ? LocalDateTime.now() : null);
        taskRepository.save(task);

        LearningRoadmap roadmap = task.getRoadmap();
        recalculateProgress(roadmap, userId);
        List<LearningTask> tasks = taskRepository.findByRoadmapIdAndUserIdOrderByPhaseOrderAscIdAsc(roadmap.getId(), userId);
        return toDto(roadmap, tasks);
    }

    @Transactional
    public void deleteRoadmap(Long userId, Long roadmapId) {
        LearningRoadmap roadmap = findOwnedRoadmap(userId, roadmapId);
        taskRepository.deleteByRoadmapIdAndUserId(roadmapId, userId);
        roadmapRepository.delete(roadmap);
    }

    private void recalculateProgress(LearningRoadmap roadmap, Long userId) {
        long total = taskRepository.countByRoadmapIdAndUserId(roadmap.getId(), userId);
        long done = taskRepository.countByRoadmapIdAndUserIdAndCompletedTrue(roadmap.getId(), userId);
        int pct = total == 0 ? 0 : (int) Math.round((done * 100.0) / total);
        roadmap.setProgressPercentage(pct);
        roadmapRepository.save(roadmap);
    }

    private LearningRoadmap findOwnedRoadmap(Long userId, Long roadmapId) {
        return roadmapRepository.findByIdAndUserId(roadmapId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Learning roadmap not found"));
    }

    private LearningRoadmapDto toDto(LearningRoadmap r, List<LearningTask> tasks) {
        return new LearningRoadmapDto(
                r.getId(),
                r.getTitle(),
                r.getTargetRole(),
                r.getDescription(),
                r.getEstimatedWeeks(),
                r.getProgressPercentage(),
                r.isAiGenerated(),
                r.getModelUsed(),
                r.getCreatedAt(),
                r.getUpdatedAt(),
                tasks.stream().map(this::toTaskDto).toList()
        );
    }

    private LearningRoadmapDto.LearningTaskDto toTaskDto(LearningTask t) {
        return new LearningRoadmapDto.LearningTaskDto(
                t.getId(),
                t.getRoadmap().getId(),
                t.getTitle(),
                t.getDescription(),
                t.getResourceUrl(),
                t.getResourceType(),
                t.getPhaseOrder(),
                t.getEstimatedHours(),
                t.isCompleted(),
                t.getCompletedAt()
        );
    }
}
