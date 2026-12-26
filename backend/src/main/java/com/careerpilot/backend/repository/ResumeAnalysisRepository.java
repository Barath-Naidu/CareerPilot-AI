package com.careerpilot.backend.repository;

import com.careerpilot.backend.entity.ResumeAnalysis;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ResumeAnalysisRepository extends JpaRepository<ResumeAnalysis, Long> {
    List<ResumeAnalysis> findByUserIdAndResumeIdOrderByCreatedAtDesc(Long userId, Long resumeId);
    List<ResumeAnalysis> findByUserIdOrderByCreatedAtDesc(Long userId);
    Optional<ResumeAnalysis> findByIdAndUserId(Long id, Long userId);
    Optional<ResumeAnalysis> findFirstByUserIdOrderByCreatedAtDesc(Long userId);
    void deleteByResumeIdAndUserId(Long resumeId, Long userId);
    void deleteByUserId(Long userId);
}
