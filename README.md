# CareerPilot AI

CareerPilot AI is a full-stack, privacy-first career intelligence SaaS platform powered by **Spring Boot 4.2.1 (Java 25)**, **React 19 + Vite + Tailwind CSS**, **MySQL**, and **local Ollama (`qwen2.5:7b`)** inference.

## Key Features

- **JWT Authentication & Security**: Registration, login, logout with token revocation, BCrypt password hashing, and strict user-specific data isolation.
- **Career Dashboard**: Real database-driven KPIs and Recharts visualizations across resumes, ATS scores, job matches, skill gaps, roadmaps, interviews, and applications.
- **Resumes & AI ATS Studio**: Secure PDF upload, Apache PDFBox text extraction, ATS compatibility scoring, keyword detection, and AI-powered bullet/summary rewrites.
- **Job Descriptions & Matching**: Parse job requirements and skills with Qwen 2.5 7B and benchmark resume-to-job compatibility.
- **Skill Gap Analysis**: Uncover missing skills against target roles or job descriptions and track resolution progress.
- **Learning Roadmaps**: Generate multi-phase AI study plans with interactive milestone checklists and progress tracking.
- **AI Mock Interviews**: Generate tailored technical, behavioral, or system design questions, submit answers, receive instant AI scoring, and view final committee feedback.
- **Job Application Tracker**: Manage applications across pipeline stages (`SAVED` → `OFFER` / `REJECTED`) with response, interview, and offer analytics.
- **Profile, Skills & Settings**: Manage education, work experience, skills inventory, light/dark themes, password updates, and account deletion.

## Repository Structure

```text
CareerPilot-AI/
├── backend/                  # Spring Boot 4.2.1 (Java 25, Maven) REST API
├── frontend/                 # React + Vite + Tailwind CSS + Recharts SPA
└── docs/                     # Architecture, DB Schema, API & Installation docs
```

## Quick Start (macOS)

1. Ensure **MySQL** (`localhost:3306`) and **Ollama** (`localhost:11434` with `qwen2.5:7b`) are running.
2. Start the backend (`http://localhost:8080`):
   ```bash
   cd backend
   cp .env.example .env   # configure DB_PASSWORD and JWT_SECRET
   mvn spring-boot:run
   ```
3. Start the frontend (`http://localhost:5173`):
   ```bash
   cd frontend
   npm install
   npm run dev
   ```
4. Open [http://localhost:5173](http://localhost:5173).

See [docs/INSTALLATION_GUIDE.md](docs/INSTALLATION_GUIDE.md) for detailed macOS setup instructions.
