package com.careerpilot.backend.repository;

import com.careerpilot.backend.entity.LearningTask;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface LearningTaskRepository extends JpaRepository<LearningTask, Long> {
    List<LearningTask> findByRoadmapIdAndUserIdOrderByPhaseOrderAscIdAsc(Long roadmapId, Long userId);
    Optional<LearningTask> findByIdAndUserId(Long id, Long userId);
    long countByRoadmapIdAndUserId(Long roadmapId, Long userId);
    long countByRoadmapIdAndUserIdAndCompletedTrue(Long roadmapId, Long userId);
    long countByUserId(Long userId);
    long countByUserIdAndCompletedTrue(Long userId);
    void deleteByRoadmapIdAndUserId(Long roadmapId, Long userId);
    void deleteByUserId(Long userId);
}
