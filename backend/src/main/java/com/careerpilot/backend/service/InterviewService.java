package com.careerpilot.backend.service;

import com.careerpilot.backend.dto.interview.InterviewSessionDto;
import com.careerpilot.backend.entity.*;
import com.careerpilot.backend.exception.BadRequestException;
import com.careerpilot.backend.exception.ResourceNotFoundException;
import com.careerpilot.backend.repository.InterviewQuestionRepository;
import com.careerpilot.backend.repository.InterviewSessionRepository;
import com.careerpilot.backend.repository.UserRepository;
import com.careerpilot.backend.service.ai.AiCareerService;
import com.careerpilot.backend.util.JsonUtil;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Service
public class InterviewService {

    private final InterviewSessionRepository sessionRepository;
    private final InterviewQuestionRepository questionRepository;
    private final UserRepository userRepository;
    private final JobService jobService;
    private final ResumeService resumeService;
    private final AiCareerService aiCareerService;
    private final JsonUtil jsonUtil;

    public InterviewService(
            InterviewSessionRepository sessionRepository,
            InterviewQuestionRepository questionRepository,
            UserRepository userRepository,
            JobService jobService,
            ResumeService resumeService,
            AiCareerService aiCareerService,
            JsonUtil jsonUtil) {
        this.sessionRepository = sessionRepository;
        this.questionRepository = questionRepository;
        this.userRepository = userRepository;
        this.jobService = jobService;
        this.resumeService = resumeService;
        this.aiCareerService = aiCareerService;
        this.jsonUtil = jsonUtil;
    }

    @Transactional
    public InterviewSessionDto startSession(Long userId, InterviewSessionDto.StartRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        Job job = request.jobId() != null ? jobService.findOwnedJob(userId, request.jobId()) : null;
        Resume resume = request.resumeId() != null ? resumeService.findOwnedResume(userId, request.resumeId()) : null;

        String type = request.interviewType() != null ? request.interviewType().toUpperCase() : "MIXED";
        String difficulty = request.difficulty() != null ? request.difficulty().toUpperCase() : "MID";
        int count = request.questionCount() != null ? request.questionCount() : 5;

        List<AiCareerService.GeneratedQuestion> generated = aiCareerService.generateInterviewQuestions(
                request.targetRole().trim(),
                type,
                difficulty,
                resume != null ? resume.getExtractedText() : "",
                job != null ? job.getDescription() : "",
                count
        );

        InterviewSession session = new InterviewSession();
        session.setUser(user);
        session.setJob(job);
        session.setTargetRole(request.targetRole().trim());
        session.setInterviewType(type);
        session.setDifficulty(difficulty);
        session.setStatus("IN_PROGRESS");
        session.setModelUsed(aiCareerService.getModelName());
        InterviewSession savedSession = sessionRepository.save(session);

        List<InterviewQuestion> savedQuestions = new ArrayList<>();
        int order = 1;
        for (AiCareerService.GeneratedQuestion gq : generated) {
            InterviewQuestion q = new InterviewQuestion();
            q.setSession(savedSession);
            q.setQuestionOrder(order++);
            q.setQuestionText(gq.questionText());
            q.setTopic(gq.topic());
            q.setExpectedKeyPoints(gq.expectedKeyPoints());
            q.setStrengthsJson("[]");
            q.setImprovementsJson("[]");
            savedQuestions.add(questionRepository.save(q));
        }

        return toDto(savedSession, savedQuestions);
    }

    @Transactional(readOnly = true)
    public List<InterviewSessionDto> listSessions(Long userId) {
        return sessionRepository.findByUserIdOrderByCreatedAtDesc(userId)
                .stream()
                .map(s -> toDto(s, questionRepository.findBySessionIdOrderByQuestionOrderAscIdAsc(s.getId())))
                .toList();
    }

    @Transactional(readOnly = true)
    public InterviewSessionDto getSession(Long userId, Long sessionId) {
        InterviewSession session = findOwnedSession(userId, sessionId);
        List<InterviewQuestion> questions = questionRepository.findBySessionIdOrderByQuestionOrderAscIdAsc(sessionId);
        return toDto(session, questions);
    }

    @Transactional
    public InterviewSessionDto.InterviewQuestionDto submitAnswer(
            Long userId, Long sessionId, Long questionId, InterviewSessionDto.SubmitAnswerRequest request) {
        InterviewSession session = findOwnedSession(userId, sessionId);
        InterviewQuestion question = questionRepository.findByIdAndSessionUserId(questionId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Interview question not found"));

        if (!question.getSession().getId().equals(session.getId())) {
            throw new BadRequestException("Question does not belong to this interview session");
        }

        AiCareerService.AnswerEvaluation eval = aiCareerService.evaluateInterviewAnswer(
                session.getTargetRole(),
                question.getQuestionText(),
                question.getExpectedKeyPoints(),
                request.answer().trim()
        );

        question.setUserAnswer(request.answer().trim());
        question.setScore(eval.score());
        question.setAiFeedback(eval.feedback());
        question.setStrengthsJson(jsonUtil.toJson(eval.strengths()));
        question.setImprovementsJson(jsonUtil.toJson(eval.improvements()));
        question.setAnsweredAt(LocalDateTime.now());
        InterviewQuestion saved = questionRepository.save(question);

        return toQuestionDto(saved);
    }

    @Transactional
    public InterviewSessionDto completeSession(Long userId, Long sessionId) {
        InterviewSession session = findOwnedSession(userId, sessionId);
        List<InterviewQuestion> questions = questionRepository.findBySessionIdOrderByQuestionOrderAscIdAsc(sessionId);

        List<InterviewQuestion> answered = questions.stream()
                .filter(q -> q.getScore() != null)
                .toList();
        if (answered.isEmpty()) {
            throw new BadRequestException("Answer at least one question before completing the interview session");
        }

        int avg = (int) Math.round(answered.stream().mapToInt(InterviewQuestion::getScore).average().orElse(0));
        List<String> summaries = answered.stream()
                .map(q -> "Q" + q.getQuestionOrder() + " (" + q.getTopic() + "): score " + q.getScore() + "/100 - " + q.getAiFeedback())
                .toList();

        AiCareerService.SessionSummary aiSummary = aiCareerService.summarizeInterviewSession(
                session.getTargetRole(), summaries, avg);

        session.setStatus("COMPLETED");
        session.setOverallScore(aiSummary.overallScore());
        session.setOverallFeedback(aiSummary.overallFeedback());
        session.setCompletedAt(LocalDateTime.now());
        InterviewSession saved = sessionRepository.save(session);

        return toDto(saved, questions);
    }

    @Transactional
    public void deleteSession(Long userId, Long sessionId) {
        InterviewSession session = findOwnedSession(userId, sessionId);
        questionRepository.deleteBySessionId(sessionId);
        sessionRepository.delete(session);
    }

    private InterviewSession findOwnedSession(Long userId, Long sessionId) {
        return sessionRepository.findByIdAndUserId(sessionId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Interview session not found"));
    }

    private InterviewSessionDto toDto(InterviewSession s, List<InterviewQuestion> questions) {
        return new InterviewSessionDto(
                s.getId(),
                s.getJob() != null ? s.getJob().getId() : null,
                s.getTargetRole(),
                s.getInterviewType(),
                s.getDifficulty(),
                s.getStatus(),
                s.getOverallScore(),
                s.getOverallFeedback(),
                s.getModelUsed(),
                s.getCreatedAt(),
                s.getCompletedAt(),
                questions.stream().map(this::toQuestionDto).toList()
        );
    }

    private InterviewSessionDto.InterviewQuestionDto toQuestionDto(InterviewQuestion q) {
        return new InterviewSessionDto.InterviewQuestionDto(
                q.getId(),
                q.getQuestionOrder(),
                q.getQuestionText(),
                q.getTopic(),
                q.getExpectedKeyPoints(),
                q.getUserAnswer(),
                q.getScore(),
                q.getAiFeedback(),
                jsonUtil.toStringList(q.getStrengthsJson()),
                jsonUtil.toStringList(q.getImprovementsJson()),
                q.getAnsweredAt()
        );
    }
}
