package com.careerpilot.backend.service;

import com.careerpilot.backend.dto.profile.ProfileDto;
import com.careerpilot.backend.entity.Skill;
import com.careerpilot.backend.entity.User;
import com.careerpilot.backend.entity.UserProfile;
import com.careerpilot.backend.entity.UserSkill;
import com.careerpilot.backend.exception.ConflictException;
import com.careerpilot.backend.exception.ResourceNotFoundException;
import com.careerpilot.backend.repository.SkillRepository;
import com.careerpilot.backend.repository.UserProfileRepository;
import com.careerpilot.backend.repository.UserRepository;
import com.careerpilot.backend.repository.UserSkillRepository;
import com.careerpilot.backend.util.JsonUtil;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import tools.jackson.core.type.TypeReference;

import java.util.Collections;
import java.util.List;
import java.util.UUID;

@Service
public class ProfileService {

    private final UserRepository userRepository;
    private final UserProfileRepository profileRepository;
    private final SkillRepository skillRepository;
    private final UserSkillRepository userSkillRepository;
    private final JsonUtil jsonUtil;

    public ProfileService(
            UserRepository userRepository,
            UserProfileRepository profileRepository,
            SkillRepository skillRepository,
            UserSkillRepository userSkillRepository,
            JsonUtil jsonUtil) {
        this.userRepository = userRepository;
        this.profileRepository = profileRepository;
        this.skillRepository = skillRepository;
        this.userSkillRepository = userSkillRepository;
        this.jsonUtil = jsonUtil;
    }

    @Transactional
    public ProfileDto getProfile(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        UserProfile profile = getOrCreateProfile(user);
        List<ProfileDto.UserSkillDto> skills = listUserSkills(userId);
        return toDto(user, profile, skills);
    }

    @Transactional
    public ProfileDto updateProfile(Long userId, ProfileDto.UpdateProfileRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        if (request.fullName() != null && !request.fullName().isBlank()) {
            user.setFullName(request.fullName().trim());
            userRepository.save(user);
        }

        UserProfile profile = getOrCreateProfile(user);
        profile.setHeadline(trimOrNull(request.headline()));
        profile.setSummary(trimOrNull(request.summary()));
        profile.setLocation(trimOrNull(request.location()));
        profile.setPhone(trimOrNull(request.phone()));
        profile.setLinkedinUrl(trimOrNull(request.linkedinUrl()));
        profile.setGithubUrl(trimOrNull(request.githubUrl()));
        profile.setPortfolioUrl(trimOrNull(request.portfolioUrl()));
        profile.setYearsOfExperience(request.yearsOfExperience());
        profile.setTargetRole(trimOrNull(request.targetRole()));
        profile.setTargetSalary(trimOrNull(request.targetSalary()));

        if (request.education() != null) {
            List<ProfileDto.EducationItem> normalizedEdu = request.education().stream()
                    .map(e -> new ProfileDto.EducationItem(
                            (e.id() == null || e.id().isBlank()) ? UUID.randomUUID().toString() : e.id(),
                            e.institution(), e.degree(), e.fieldOfStudy(), e.startYear(), e.endYear(), e.grade()
                    ))
                    .toList();
            profile.setEducationJson(jsonUtil.toJson(normalizedEdu));
        }

        if (request.experience() != null) {
            List<ProfileDto.ExperienceItem> normalizedExp = request.experience().stream()
                    .map(e -> new ProfileDto.ExperienceItem(
                            (e.id() == null || e.id().isBlank()) ? UUID.randomUUID().toString() : e.id(),
                            e.company(), e.title(), e.location(), e.startDate(), e.endDate(), e.current(), e.description()
                    ))
                    .toList();
            profile.setExperienceJson(jsonUtil.toJson(normalizedExp));
        }

        UserProfile saved = profileRepository.save(profile);
        return toDto(user, saved, listUserSkills(userId));
    }

    @Transactional(readOnly = true)
    public List<ProfileDto.UserSkillDto> listUserSkills(Long userId) {
        return userSkillRepository.findByUserIdOrderByCreatedAtDesc(userId)
                .stream()
                .map(this::toSkillDto)
                .toList();
    }

    @Transactional
    public ProfileDto.UserSkillDto addUserSkill(Long userId, ProfileDto.AddSkillRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        String skillName = request.name().trim();
        Skill skill = skillRepository.findByNameIgnoreCase(skillName)
                .orElseGet(() -> skillRepository.save(new Skill(
                        skillName,
                        request.category() != null && !request.category().isBlank()
                                ? request.category().trim()
                                : "Technical"
                )));

        if (userSkillRepository.findByUserIdAndSkillId(userId, skill.getId()).isPresent()) {
            throw new ConflictException("Skill '" + skill.getName() + "' is already in your profile");
        }

        UserSkill userSkill = new UserSkill();
        userSkill.setUser(user);
        userSkill.setSkill(skill);
        userSkill.setProficiencyLevel(normalizeProficiency(request.proficiencyLevel()));
        userSkill.setYearsExperience(request.yearsExperience());
        userSkill.setVerified(false);

        return toSkillDto(userSkillRepository.save(userSkill));
    }

    @Transactional
    public void removeUserSkill(Long userId, Long userSkillId) {
        UserSkill us = userSkillRepository.findByIdAndUserId(userSkillId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("User skill not found"));
        userSkillRepository.delete(us);
    }

    private UserProfile getOrCreateProfile(User user) {
        return profileRepository.findByUserId(user.getId())
                .orElseGet(() -> {
                    UserProfile p = new UserProfile();
                    p.setUser(user);
                    p.setEducationJson("[]");
                    p.setExperienceJson("[]");
                    return profileRepository.save(p);
                });
    }

    private String normalizeProficiency(String level) {
        if (level == null || level.isBlank()) {
            return "INTERMEDIATE";
        }
        String upper = level.trim().toUpperCase();
        return switch (upper) {
            case "BEGINNER", "INTERMEDIATE", "ADVANCED", "EXPERT" -> upper;
            default -> "INTERMEDIATE";
        };
    }

    private String trimOrNull(String s) {
        return (s == null || s.isBlank()) ? null : s.trim();
    }

    private ProfileDto toDto(User user, UserProfile profile, List<ProfileDto.UserSkillDto> skills) {
        List<ProfileDto.EducationItem> edu = jsonUtil.fromJson(
                profile.getEducationJson(),
                new TypeReference<List<ProfileDto.EducationItem>>() {},
                Collections.emptyList()
        );
        List<ProfileDto.ExperienceItem> exp = jsonUtil.fromJson(
                profile.getExperienceJson(),
                new TypeReference<List<ProfileDto.ExperienceItem>>() {},
                Collections.emptyList()
        );

        return new ProfileDto(
                user.getId(),
                user.getFullName(),
                user.getEmail(),
                profile.getHeadline(),
                profile.getSummary(),
                profile.getLocation(),
                profile.getPhone(),
                profile.getLinkedinUrl(),
                profile.getGithubUrl(),
                profile.getPortfolioUrl(),
                profile.getYearsOfExperience(),
                profile.getTargetRole(),
                profile.getTargetSalary(),
                edu,
                exp,
                skills,
                profile.getUpdatedAt()
        );
    }

    private ProfileDto.UserSkillDto toSkillDto(UserSkill us) {
        return new ProfileDto.UserSkillDto(
                us.getId(),
                us.getSkill().getId(),
                us.getSkill().getName(),
                us.getSkill().getCategory(),
                us.getProficiencyLevel(),
                us.getYearsExperience(),
                us.isVerified()
        );
    }
}
