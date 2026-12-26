package com.careerpilot.backend.repository;

import com.careerpilot.backend.entity.InterviewQuestion;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface InterviewQuestionRepository extends JpaRepository<InterviewQuestion, Long> {
    List<InterviewQuestion> findBySessionIdOrderByQuestionOrderAscIdAsc(Long sessionId);
    Optional<InterviewQuestion> findByIdAndSessionUserId(Long id, Long userId);
    void deleteBySessionId(Long sessionId);
}
