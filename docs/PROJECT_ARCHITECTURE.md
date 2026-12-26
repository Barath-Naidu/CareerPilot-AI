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
  ├── AI Layer (AiProviderClient -> OllamaClient (:11434, qwen2.5:7b) | GroqClient (GroqCloud OpenAI-compatible API))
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

- `AiProviderConfig` selects the active `AiProviderClient` via `AI_PROVIDER` (`ollama` by default for local dev; `groq` in production).
- `OllamaClient` sends structured JSON chat requests (`format: "json"`, `stream: false`, `temperature: 0.2`) to `http://localhost:11434/api/chat` targeting `qwen2.5:7b`.
- `GroqClient` calls GroqCloud's OpenAI-compatible `POST /chat/completions` endpoint using `GROQ_API_KEY` (read solely from environment variables) and `openai/gpt-oss-120b`.
- `AiCareerService` maps structured responses for Resume ATS Analysis, Resume Rewrites, Job Description Parsing, Resume-to-Job Matching, Skill Gap Analysis, Learning Roadmaps, Interview Question Generation, and Answer Evaluation.
- If the active AI provider is unavailable, unconfigured, rate-limited, or times out, `AiServiceUnavailableException` returns `HTTP 503 Service Unavailable` with an explicit error—never fabricated results.
