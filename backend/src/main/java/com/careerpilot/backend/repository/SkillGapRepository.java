package com.careerpilot.backend.repository;

import com.careerpilot.backend.entity.SkillGap;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface SkillGapRepository extends JpaRepository<SkillGap, Long> {
    List<SkillGap> findByUserIdOrderByCreatedAtDesc(Long userId);
    List<SkillGap> findByUserIdAndStatusOrderByCreatedAtDesc(Long userId, String status);
    Optional<SkillGap> findByIdAndUserId(Long id, Long userId);
    long countByUserIdAndStatus(Long userId, String status);
    void deleteByJobIdAndUserId(Long jobId, Long userId);
    void deleteByUserId(Long userId);
}
