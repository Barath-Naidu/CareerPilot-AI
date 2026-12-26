package com.careerpilot.backend.repository;

import com.careerpilot.backend.entity.LearningRoadmap;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface LearningRoadmapRepository extends JpaRepository<LearningRoadmap, Long> {
    List<LearningRoadmap> findByUserIdOrderByCreatedAtDesc(Long userId);
    Optional<LearningRoadmap> findByIdAndUserId(Long id, Long userId);
    long countByUserId(Long userId);
    void deleteByUserId(Long userId);
}
