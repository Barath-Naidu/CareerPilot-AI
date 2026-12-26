package com.careerpilot.backend.service;

import com.careerpilot.backend.dto.resume.ResumeAnalysisDto;
import com.careerpilot.backend.dto.resume.ResumeDto;
import com.careerpilot.backend.entity.Resume;
import com.careerpilot.backend.entity.ResumeAnalysis;
import com.careerpilot.backend.entity.User;
import com.careerpilot.backend.exception.BadRequestException;
import com.careerpilot.backend.exception.ResourceNotFoundException;
import com.careerpilot.backend.repository.JobMatchRepository;
import com.careerpilot.backend.repository.ResumeAnalysisRepository;
import com.careerpilot.backend.repository.ResumeRepository;
import com.careerpilot.backend.repository.UserRepository;
import com.careerpilot.backend.service.ai.AiCareerService;
import com.careerpilot.backend.util.JsonUtil;
import org.apache.pdfbox.Loader;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.text.PDFTextStripper;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.FileSystemResource;
import org.springframework.core.io.Resource;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.List;
import java.util.UUID;

@Service
public class ResumeService {

    private final ResumeRepository resumeRepository;
    private final ResumeAnalysisRepository resumeAnalysisRepository;
    private final JobMatchRepository jobMatchRepository;
    private final UserRepository userRepository;
    private final AiCareerService aiCareerService;
    private final JsonUtil jsonUtil;
    private final Path uploadRoot;

    public ResumeService(
            ResumeRepository resumeRepository,
            ResumeAnalysisRepository resumeAnalysisRepository,
            JobMatchRepository jobMatchRepository,
            UserRepository userRepository,
            AiCareerService aiCareerService,
            JsonUtil jsonUtil,
            @Value("${app.storage.upload-dir:./uploads/resumes}") String uploadDir) {
        this.resumeRepository = resumeRepository;
        this.resumeAnalysisRepository = resumeAnalysisRepository;
        this.jobMatchRepository = jobMatchRepository;
        this.userRepository = userRepository;
        this.aiCareerService = aiCareerService;
        this.jsonUtil = jsonUtil;
        this.uploadRoot = Paths.get(uploadDir).toAbsolutePath().normalize();
    }

    @Transactional
    public ResumeDto uploadResume(Long userId, MultipartFile file, String title, boolean makePrimary) {
        if (file == null || file.isEmpty()) {
            throw new BadRequestException("Please select a non-empty PDF file to upload");
        }

        String originalName = file.getOriginalFilename() != null ? Paths.get(file.getOriginalFilename()).getFileName().toString() : "resume.pdf";
        if (!originalName.toLowerCase().endsWith(".pdf")) {
            throw new BadRequestException("Only PDF files (.pdf) are supported");
        }

        byte[] bytes;
        try {
            bytes = file.getBytes();
        } catch (IOException e) {
            throw new BadRequestException("Unable to read uploaded file");
        }

        if (bytes.length < 5 || bytes[0] != '%' || bytes[1] != 'P' || bytes[2] != 'D' || bytes[3] != 'F') {
            throw new BadRequestException("Invalid PDF file signature");
        }

        String extractedText = extractTextFromPdf(bytes);
        if (extractedText.isBlank()) {
            throw new BadRequestException("Could not extract readable text from this PDF. Please upload a text-based PDF resume.");
        }

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        Path userDir = uploadRoot.resolve("user_" + userId).normalize();
        if (!userDir.startsWith(uploadRoot)) {
            throw new BadRequestException("Invalid storage path");
        }

        String storedName = UUID.randomUUID() + ".pdf";
        Path targetPath = userDir.resolve(storedName).normalize();
        try {
            Files.createDirectories(userDir);
            Files.write(targetPath, bytes);
        } catch (IOException e) {
            throw new IllegalStateException("Failed to store resume file", e);
        }

        List<Resume> existing = resumeRepository.findByUserIdOrderByUploadedAtDesc(userId);
        boolean shouldBePrimary = makePrimary || existing.isEmpty();
        if (shouldBePrimary) {
            clearPrimaryFlag(userId);
        }

        Resume resume = new Resume();
        resume.setUser(user);
        resume.setTitle((title != null && !title.isBlank()) ? title.trim() : stripPdfExtension(originalName));
        resume.setOriginalFileName(originalName);
        resume.setStoredFileName(storedName);
        resume.setFilePath(targetPath.toString());
        resume.setFileSize((long) bytes.length);
        resume.setContentType("application/pdf");
        resume.setExtractedText(extractedText);
        resume.setPrimary(shouldBePrimary);

        Resume saved = resumeRepository.save(resume);
        return toDto(saved, null);
    }

    @Transactional(readOnly = true)
    public List<ResumeDto> listResumes(Long userId) {
        return resumeRepository.findByUserIdOrderByUploadedAtDesc(userId)
                .stream()
                .map(r -> toDto(r, findLatestAnalysisForResume(userId, r.getId())))
                .toList();
    }

    @Transactional(readOnly = true)
    public ResumeDto getResume(Long userId, Long resumeId) {
        Resume resume = findOwnedResume(userId, resumeId);
        return toDto(resume, findLatestAnalysisForResume(userId, resumeId));
    }

    @Transactional
    public ResumeDto setPrimary(Long userId, Long resumeId) {
        Resume resume = findOwnedResume(userId, resumeId);
        clearPrimaryFlag(userId);
        resume.setPrimary(true);
        Resume saved = resumeRepository.save(resume);
        return toDto(saved, findLatestAnalysisForResume(userId, resumeId));
    }

    @Transactional
    public void deleteResume(Long userId, Long resumeId) {
        Resume resume = findOwnedResume(userId, resumeId);
        boolean wasPrimary = resume.isPrimary();

        jobMatchRepository.deleteByResumeIdAndUserId(resumeId, userId);
        resumeAnalysisRepository.deleteByResumeIdAndUserId(resumeId, userId);
        resumeRepository.delete(resume);

        try {
            Files.deleteIfExists(Paths.get(resume.getFilePath()));
        } catch (IOException ignored) {
        }

        if (wasPrimary) {
            resumeRepository.findByUserIdOrderByUploadedAtDesc(userId).stream().findFirst().ifPresent(next -> {
                next.setPrimary(true);
                resumeRepository.save(next);
            });
        }
    }

    @Transactional(readOnly = true)
    public Resource loadResumeFile(Long userId, Long resumeId) {
        Resume resume = findOwnedResume(userId, resumeId);
        Path path = Paths.get(resume.getFilePath());
        if (!Files.exists(path)) {
            throw new ResourceNotFoundException("Resume PDF file was not found on storage");
        }
        return new FileSystemResource(path);
    }

    @Transactional
    public ResumeAnalysisDto analyzeResume(Long userId, Long resumeId, String targetRole) {
        Resume resume = findOwnedResume(userId, resumeId);
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        AiCareerService.ResumeAnalysisResult ai = aiCareerService.analyzeResume(resume.getExtractedText(), targetRole);

        ResumeAnalysis analysis = new ResumeAnalysis();
        analysis.setUser(user);
        analysis.setResume(resume);
        analysis.setAtsScore(ai.atsScore());
        analysis.setOverallScore(ai.overallScore());
        analysis.setSummary(ai.summary());
        analysis.setStrengthsJson(jsonUtil.toJson(ai.strengths()));
        analysis.setWeaknessesJson(jsonUtil.toJson(ai.weaknesses()));
        analysis.setSuggestionsJson(jsonUtil.toJson(ai.suggestions()));
        analysis.setKeywordsDetectedJson(jsonUtil.toJson(ai.keywordsDetected()));
        analysis.setImprovedSummary(ai.improvedSummary());
        analysis.setModelUsed(aiCareerService.getModelName());

        ResumeAnalysis saved = resumeAnalysisRepository.save(analysis);
        return toAnalysisDto(saved);
    }

    public AiCareerService.ResumeImprovementResult improveResume(Long userId, Long resumeId, String targetRole, String focusArea) {
        Resume resume = findOwnedResume(userId, resumeId);
        return aiCareerService.improveResume(resume.getExtractedText(), focusArea, targetRole);
    }

    @Transactional(readOnly = true)
    public List<ResumeAnalysisDto> listAnalysesForResume(Long userId, Long resumeId) {
        findOwnedResume(userId, resumeId);
        return resumeAnalysisRepository.findByUserIdAndResumeIdOrderByCreatedAtDesc(userId, resumeId)
                .stream()
                .map(this::toAnalysisDto)
                .toList();
    }

    public Resume findOwnedResume(Long userId, Long resumeId) {
        return resumeRepository.findByIdAndUserId(resumeId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Resume not found"));
    }

    private void clearPrimaryFlag(Long userId) {
        List<Resume> resumes = resumeRepository.findByUserIdOrderByUploadedAtDesc(userId);
        for (Resume r : resumes) {
            if (r.isPrimary()) {
                r.setPrimary(false);
                resumeRepository.save(r);
            }
        }
    }

    private ResumeAnalysisDto findLatestAnalysisForResume(Long userId, Long resumeId) {
        return resumeAnalysisRepository.findByUserIdAndResumeIdOrderByCreatedAtDesc(userId, resumeId)
                .stream()
                .findFirst()
                .map(this::toAnalysisDto)
                .orElse(null);
    }

    private String extractTextFromPdf(byte[] bytes) {
        try (PDDocument document = Loader.loadPDF(bytes)) {
            PDFTextStripper stripper = new PDFTextStripper();
            stripper.setSortByPosition(true);
            String text = stripper.getText(document);
            return text != null ? text.trim() : "";
        } catch (IOException e) {
            throw new BadRequestException("Failed to parse PDF document: " + e.getMessage());
        }
    }

    private String stripPdfExtension(String name) {
        if (name.toLowerCase().endsWith(".pdf")) {
            return name.substring(0, name.length() - 4);
        }
        return name;
    }

    private ResumeDto toDto(Resume resume, ResumeAnalysisDto latestAnalysis) {
        return new ResumeDto(
                resume.getId(),
                resume.getTitle(),
                resume.getOriginalFileName(),
                resume.getFileSize(),
                resume.getContentType(),
                resume.getExtractedText(),
                resume.isPrimary(),
                resume.getUploadedAt(),
                resume.getUpdatedAt(),
                latestAnalysis
        );
    }

    public ResumeAnalysisDto toAnalysisDto(ResumeAnalysis a) {
        return new ResumeAnalysisDto(
                a.getId(),
                a.getResume().getId(),
                a.getAtsScore(),
                a.getOverallScore(),
                a.getSummary(),
                jsonUtil.toStringList(a.getStrengthsJson()),
                jsonUtil.toStringList(a.getWeaknessesJson()),
                jsonUtil.toStringList(a.getSuggestionsJson()),
                jsonUtil.toStringList(a.getKeywordsDetectedJson()),
                a.getImprovedSummary(),
                a.getModelUsed(),
                a.getCreatedAt()
        );
    }
}
