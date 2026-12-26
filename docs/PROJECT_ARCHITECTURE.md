# Project Architecture

## High-Level Architecture

CareerPilot AI follows a clean layered full-stack architecture:

```text
[React + Vite + Tailwind + Recharts (:5173)]
                  │  HTTP / JSON + JWT Bearer Token
                  ▼
[Spring Boot 4.2.1 REST API (:8080)]
  ├── Security Filter Chain (Stateless JWT + Token Blacklist + BCrypt)
  ├── Controllers (/api/v1/*) + @RestControllerAdvice Error Handler
  ├── Services (Domain logic + Apache PDFBox + User Isolation)
  ├── AI Layer (OllamaClient -> HttpClient -> :11434/api/chat, qwen2.5:7b)
  └── Spring Data JPA / Hibernate 7
                  │
                  ▼
[MySQL (:3306 / careerpilot_db)] + [Local File Storage (./uploads/resumes)]
```

## Security & Isolation Design

- **Stateless JWT Authentication**: Tokens signed with HMAC-SHA256 (`jjwt`) carry user ID, email, and role.
- **Token Revocation on Logout**: `TokenBlacklistService` invalidates logged-out tokens until their expiration.
- **Password Storage**: `BCryptPasswordEncoder` hashes every password before persisting.
- **User Isolation**: Every repository lookup uses `findByIdAndUserId(...)` or `findByUserId(...)` using the authenticated `SecurityUtils.getCurrentUserId()`, preventing cross-user access.
- **File Upload Safety**: Validates `.pdf` extension, `%PDF` magic bytes, 10 MB size ceiling, UUID filenames, and normalized path containment.

## AI Integration Design

- `OllamaClient` sends structured JSON chat requests (`format: "json"`, `stream: false`, `temperature: 0.2`) to `http://localhost:11434/api/chat` targeting `qwen2.5:7b`.
- `AiCareerService` maps structured responses for Resume ATS Analysis, Resume Rewrites, Job Description Parsing, Resume-to-Job Matching, Skill Gap Analysis, Learning Roadmaps, Interview Question Generation, and Answer Evaluation.
- If Ollama or the configured model is unreachable, `AiServiceUnavailableException` returns `HTTP 503 Service Unavailable` with an explicit error—never fabricated results.
