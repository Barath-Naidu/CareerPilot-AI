# API Documentation

Base URL: `http://localhost:8080/api/v1`

All endpoints except `/health`, `/auth/register`, and `/auth/login` require `Authorization: Bearer <jwt_token>`.

## Health & AI Status

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/health` | Public backend health check |
| `GET` | `/ai/status` | Checks Ollama reachability and `qwen2.5:7b` availability |

## Authentication (`/auth`)

| Method | Endpoint | Description |
| --- | --- | --- |
| `POST` | `/auth/register` | Register a user (`fullName`, `email`, `password`) and return JWT |
| `POST` | `/auth/login` | Authenticate user and return JWT |
| `POST` | `/auth/logout` | Revoke active JWT token |
| `GET` | `/auth/me` | Return authenticated user profile summary |

## Dashboard (`/dashboard`)

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/dashboard` | Aggregated DB stats, score trends, and pipeline counts |

## Resumes & AI ATS (`/resumes`)

| Method | Endpoint | Description |
| --- | --- | --- |
| `POST` | `/resumes` | Multipart PDF upload (`file`, optional `title`, `makePrimary`) |
| `GET` | `/resumes` | List current user's resumes |
| `GET` | `/resumes/{id}` | Get resume details and extracted text |
| `PATCH` | `/resumes/{id}/primary` | Set resume as primary |
| `GET` | `/resumes/{id}/download` | Download original PDF |
| `DELETE` | `/resumes/{id}` | Delete resume, stored PDF, and linked analyses |
| `POST` | `/resumes/{id}/analyze` | Run AI ATS & quality analysis (`{ targetRole }`) |
| `POST` | `/resumes/{id}/improve` | Generate AI summary rewrite & bullet upgrades |
| `GET` | `/resumes/{id}/analyses` | List past AI analyses for resume |

## Jobs & Matching (`/jobs`)

| Method | Endpoint | Description |
| --- | --- | --- |
| `POST` | `/jobs` | Save job description (optional `analyzeWithAi: true`) |
| `GET` | `/jobs` | List saved jobs |
| `GET` | `/jobs/{id}` | Get job details |
| `POST` | `/jobs/{id}/analyze` | Re-run AI requirement/skill extraction |
| `POST` | `/jobs/{id}/match` | Match resume to job (`{ resumeId, syncSkillGaps }`) |
| `GET` | `/jobs/matches` | List all matches for user |
| `GET` | `/jobs/{id}/matches` | List matches for a specific job |
| `DELETE` | `/jobs/{id}` | Delete job and linked matches |

## Skill Gaps (`/skill-gaps`)

| Method | Endpoint | Description |
| --- | --- | --- |
| `POST` | `/skill-gaps/analyze` | AI skill gap analysis (`{ targetRole, jobId, resumeId }`) |
| `POST` | `/skill-gaps` | Create manual skill gap |
| `GET` | `/skill-gaps` | List skill gaps (optional `?status=OPEN`) |
| `PATCH` | `/skill-gaps/{id}` | Update status, priority, level, or recommendation |
| `DELETE` | `/skill-gaps/{id}` | Delete skill gap |

## Learning Roadmaps (`/roadmaps`)

| Method | Endpoint | Description |
| --- | --- | --- |
| `POST` | `/roadmaps/generate` | Generate AI roadmap (`{ targetRole, focusSkills, resumeId }`) |
| `GET` | `/roadmaps` | List user roadmaps with tasks |
| `GET` | `/roadmaps/{id}` | Get single roadmap |
| `POST` | `/roadmaps/{id}/tasks` | Add custom learning task |
| `PATCH` | `/roadmaps/tasks/{taskId}/toggle` | Toggle task completion and recalculate roadmap `%` |
| `DELETE` | `/roadmaps/{id}` | Delete roadmap and tasks |

## Mock Interviews (`/interviews`)

| Method | Endpoint | Description |
| --- | --- | --- |
| `POST` | `/interviews` | Start session & generate AI questions |
| `GET` | `/interviews` | List user's interview sessions |
| `GET` | `/interviews/{id}` | Get session and questions |
| `POST` | `/interviews/{sessionId}/questions/{questionId}/answer` | Submit answer for AI evaluation |
| `POST` | `/interviews/{id}/complete` | Complete session & generate final score/verdict |
| `DELETE` | `/interviews/{id}` | Delete interview session |

## Job Applications (`/applications`)

| Method | Endpoint | Description |
| --- | --- | --- |
| `POST` | `/applications` | Create tracked job application |
| `GET` | `/applications` | List applications (optional `?status=...`) |
| `GET` | `/applications/analytics` | Pipeline counts, response/interview/offer rates |
| `PUT` | `/applications/{id}` | Update application details |
| `PATCH` | `/applications/{id}/status` | Update pipeline status |
| `DELETE` | `/applications/{id}` | Delete application |

## Profile & Skills (`/profile`)

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/profile` | Get profile, education, experience, and skills |
| `PUT` | `/profile` | Update profile, education, and experience |
| `GET` | `/profile/skills` | List user skills |
| `POST` | `/profile/skills` | Add skill with category and proficiency |
| `DELETE` | `/profile/skills/{userSkillId}` | Remove skill from profile |

## Settings (`/settings`)

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/settings` | Get preferences and AI engine config |
| `PUT` | `/settings/preferences` | Update name, theme preference, notifications |
| `PUT` | `/settings/password` | Change password (verifies current password) |
| `DELETE` | `/settings/account` | Delete user account and all associated data |
