package com.careerpilot.backend.repository;

import com.careerpilot.backend.entity.JobMatch;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface JobMatchRepository extends JpaRepository<JobMatch, Long> {
    List<JobMatch> findByUserIdOrderByCreatedAtDesc(Long userId);
    List<JobMatch> findByUserIdAndJobIdOrderByCreatedAtDesc(Long userId, Long jobId);
    Optional<JobMatch> findByIdAndUserId(Long id, Long userId);
    long countByUserId(Long userId);
    void deleteByJobIdAndUserId(Long jobId, Long userId);
    void deleteByResumeIdAndUserId(Long resumeId, Long userId);
    void deleteByUserId(Long userId);
}
