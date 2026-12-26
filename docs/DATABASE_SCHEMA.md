# Database Schema

Database: `careerpilot_db` (MySQL)

All domain tables enforce user-specific data isolation via `user_id` foreign keys referencing `users(id)` and indexed lookups.

## Tables

1. **`users`**: Core authentication and account settings (`id` PK, `full_name`, `email` UNIQUE, `password` BCrypt hash, `role`, `theme_preference`, `email_notifications`, `created_at`, `updated_at`).
2. **`user_profiles`**: Extended profile metadata (`id` PK, `user_id` UNIQUE FK → `users`, `headline`, `summary`, `location`, `phone`, `linkedin_url`, `github_url`, `portfolio_url`, `years_of_experience`, `target_role`, `target_salary`, `education_json`, `experience_json`, `created_at`, `updated_at`).
3. **`skills`**: Canonical skill catalog (`id` PK, `name` UNIQUE, `category`, `created_at`).
4. **`user_skills`**: User skill proficiency join table (`id` PK, `user_id` FK → `users`, `skill_id` FK → `skills`, UNIQUE `(user_id, skill_id)`, `proficiency_level`, `years_experience`, `verified`, `created_at`, `updated_at`).
5. **`resumes`**: Uploaded PDF metadata and extracted text (`id` PK, `user_id` FK → `users`, `title`, `original_file_name`, `stored_file_name`, `file_path`, `file_size`, `content_type`, `extracted_text` LONGTEXT, `is_primary`, `uploaded_at`, `updated_at`).
6. **`resume_analyses`**: AI ATS evaluations (`id` PK, `user_id` FK → `users`, `resume_id` FK → `resumes`, `ats_score`, `overall_score`, `summary`, `strengths_json`, `weaknesses_json`, `suggestions_json`, `keywords_detected_json`, `improved_summary`, `model_used`, `created_at`).
7. **`jobs`**: Saved job descriptions and AI-extracted requirements (`id` PK, `user_id` FK → `users`, `title`, `company`, `location`, `employment_type`, `experience_level`, `description` LONGTEXT, `requirements_json`, `extracted_skills_json`, `ai_summary`, `created_at`, `updated_at`).
8. **`job_matches`**: Resume-to-job match results (`id` PK, `user_id` FK → `users`, `resume_id` FK → `resumes`, `job_id` FK → `jobs`, `match_score`, `matched_skills_json`, `missing_skills_json`, `strengths_json`, `recommendations_json`, `ai_feedback`, `model_used`, `created_at`).
9. **`skill_gaps`**: Prioritized missing skills (`id` PK, `user_id` FK → `users`, `job_id` nullable FK → `jobs`, `target_role`, `skill_name`, `current_level`, `required_level`, `priority`, `status`, `recommendation`, `created_at`, `updated_at`).
10. **`learning_roadmaps`**: Personalized learning plans (`id` PK, `user_id` FK → `users`, `title`, `target_role`, `description`, `estimated_weeks`, `progress_percentage`, `ai_generated`, `model_used`, `created_at`, `updated_at`).
11. **`learning_tasks`**: Milestones inside a roadmap (`id` PK, `roadmap_id` FK → `learning_roadmaps`, `user_id` FK → `users`, `title`, `description`, `resource_url`, `resource_type`, `phase_order`, `estimated_hours`, `completed`, `completed_at`, `created_at`, `updated_at`).
12. **`interview_sessions`**: Mock interview sessions (`id` PK, `user_id` FK → `users`, `job_id` nullable FK → `jobs`, `target_role`, `interview_type`, `difficulty`, `status`, `overall_score`, `overall_feedback`, `model_used`, `created_at`, `completed_at`).
13. **`interview_questions`**: Questions, user answers, and AI evaluations (`id` PK, `session_id` FK → `interview_sessions`, `question_order`, `question_text`, `topic`, `expected_key_points`, `user_answer`, `score`, `ai_feedback`, `strengths_json`, `improvements_json`, `answered_at`, `created_at`).
14. **`job_applications`**: Job application pipeline tracker (`id` PK, `user_id` FK → `users`, `job_id` nullable FK → `jobs`, `company`, `role_title`, `location`, `salary_range`, `job_url`, `status`, `applied_date`, `follow_up_date`, `notes`, `created_at`, `updated_at`).
