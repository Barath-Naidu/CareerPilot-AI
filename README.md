# 🚀 CareerPilot AI

<h1 align="center">CareerPilot AI</h1>

<h3 align="center">Your AI-Powered Career Intelligence Platform</h3>

<p align="center">
  An intelligent, privacy-first career development platform that helps professionals optimize resumes, discover skill gaps, prepare for interviews, and navigate their career journey with AI.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Java-25-orange?style=for-the-badge&logo=openjdk" />
  <img src="https://img.shields.io/badge/Spring%20Boot-4.2.1-brightgreen?style=for-the-badge&logo=springboot" />
  <img src="https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react" />
  <img src="https://img.shields.io/badge/Tailwind%20CSS-4-06B6D4?style=for-the-badge&logo=tailwindcss" />
  <img src="https://img.shields.io/badge/MySQL-Database-4479A1?style=for-the-badge&logo=mysql" />
</p>

<p align="center">
  <img src="https://img.shields.io/badge/AI-Ollama%20%7C%20Qwen%202.5-blueviolet?style=flat-square" />
  <img src="https://img.shields.io/badge/Docker-Containerized-2496ED?style=flat-square&logo=docker" />
  <img src="https://img.shields.io/badge/License-MIT-lightgrey?style=flat-square" />
</p>

---

## 🌟 Overview

**CareerPilot AI** is a full-stack, AI-powered career intelligence SaaS platform designed to make career development smarter, more personalized, and more accessible.

Built with **Java 25, Spring Boot 4.2.1, React 19, and MySQL**, the platform combines modern web technologies with Large Language Model (LLM) integration to provide intelligent career assistance.

From resume optimization and ATS analysis to personalized learning roadmaps and AI-powered mock interviews, CareerPilot AI brings essential career development tools together in one platform.

**Core philosophy:** Your career. Your data. Your control.

---

## ✨ Key Features

### 🔐 Authentication & Security
- Secure user registration and login.
- JWT-based authentication and authorization.
- Token revocation and logout functionality.
- BCrypt password hashing.
- User-specific data isolation.

### 📊 Career Intelligence Dashboard
- Real-time, database-driven career analytics.
- Resume and ATS score insights.
- Job matching and skill gap statistics.
- Learning roadmap and interview progress.
- Interactive charts powered by Recharts.

### 📄 AI Resume & ATS Studio
- Secure PDF resume uploads.
- PDF text extraction using Apache PDFBox.
- ATS compatibility scoring.
- Keyword detection and analysis.
- AI-powered resume bullet and professional summary rewriting.

### 🎯 Intelligent Job Matching
- Analyze job descriptions and required skills.
- Compare resumes against job requirements.
- Generate resume-to-job compatibility insights.
- Identify relevant skills and missing qualifications.

### 🧠 Skill Gap Analysis
- Identify missing skills for target job roles.
- Compare existing skills against job requirements.
- Track skill improvement progress.

### 🗺️ Personalized Learning Roadmaps
- Generate AI-powered, multi-phase learning plans.
- Interactive milestones and checklists.
- Track learning progress and completed activities.

### 🎤 AI Mock Interviews
- Generate technical, behavioral, and system design questions.
- Submit answers for AI-powered evaluation.
- Receive instant scoring and feedback.
- View final interview committee feedback.

### 💼 Job Application Tracker
- Organize and manage job applications.
- Track application pipeline stages:
  `SAVED → APPLIED → INTERVIEW → OFFER / REJECTED`
- Monitor interview activity and application progress.
- View response and offer analytics.

### 👤 Profile & Personalization
- Manage education and work experience.
- Maintain a personal skills inventory.
- Light and dark themes.
- Password management and account deletion.

---

## 🛠️ Technology Stack

| Category | Technologies |
|---|---|
| Frontend | React 19, JavaScript, React Router, Vite |
| Styling | Tailwind CSS 4 |
| Backend | Java 25, Spring Boot 4.2.1, Spring MVC |
| Security | Spring Security, JWT, BCrypt |
| ORM | Spring Data JPA, Hibernate |
| Database | MySQL, TiDB Cloud |
| AI Integration | Ollama, Qwen 2.5 7B |
| PDF Processing | Apache PDFBox 3 |
| Data Visualization | Recharts |
| API Communication | Axios, REST APIs |
| Build Tool | Apache Maven |
| Testing | JUnit, Mockito, MockMvc, Vitest |
| Containerization | Docker |
| Version Control | Git, GitHub |
| Deployment | Vercel, Render |

---

## 🤖 AI Integration

CareerPilot AI integrates Large Language Models to power intelligent career workflows.

**Local AI inference**
- Runtime: Ollama
- Model: Qwen 2.5 7B
- Endpoint: `http://localhost:11434/api/chat`

**AI capabilities**
- Resume analysis and improvement suggestions.
- Job description parsing.
- Skill gap identification.
- Personalized learning roadmap generation.
- Interview question generation and answer evaluation.

The application uses AI-generated structured responses to support its career intelligence features.

---

## 🏗️ Project Architecture

CareerPilot AI follows a full-stack architecture with a React frontend, Spring Boot REST API, relational database, and AI inference service.

```text
                  ┌──────────────────────┐
                  │      React 19        │
                  │  Vite + Tailwind CSS │
                  └──────────┬───────────┘
                             │
                             │ REST API
                             ▼
                  ┌──────────────────────┐
                  │   Spring Boot 4.2.1  │
                  │      Java 25         │
                  └──────────┬───────────┘
                             │
              ┌──────────────┼──────────────┐
              │              │              │
              ▼              ▼              ▼
       ┌────────────┐ ┌────────────┐ ┌────────────┐
       │   MySQL    │ │   Ollama   │ │   Spring   │
       │  Database  │ │ Qwen 2.5 7B│ │  Security  │
       └────────────┘ └────────────┘ └────────────┘
```

---

## 📁 Repository Structure

```text
CareerPilot-AI/
│
├── backend/
│   ├── src/
│   ├── pom.xml
│   ├── Dockerfile
│   └── .env.example
│
├── frontend/
│   ├── src/
│   ├── public/
│   ├── package.json
│   └── vite.config.js
│
├── docs/
│   ├── INSTALLATION_GUIDE.md
│   ├── API_DOCUMENTATION.md
│   └── ...
│
└── README.md
```

---

## ⚙️ Getting Started

Follow these instructions to run CareerPilot AI locally on macOS.

### Prerequisites

Make sure you have installed:

- Java 25
- Apache Maven
- Node.js and npm
- MySQL
- Ollama

### 1. Clone the Repository

```bash
git clone https://github.com/Barath-Naidu/CareerPilot-AI.git

cd CareerPilot-AI
```

### 2. Configure MySQL

Start your MySQL server and create the database:

```sql
CREATE DATABASE careerpilot_db;
```

### 3. Configure Ollama

Install Ollama and download the required model:

```bash
ollama pull qwen2.5:7b
```

Start the Ollama service:

```bash
ollama serve
```

### 4. Configure the Backend

Navigate to the backend directory:

```bash
cd backend
```

Create your environment configuration:

```bash
cp .env.example .env
```

Configure the required environment variables, including:

- Database username and password.
- JWT secret.
- AI service configuration.

Start the Spring Boot application:

```bash
mvn spring-boot:run
```

Backend URL:

`http://localhost:8080`

### 5. Configure the Frontend

Open another terminal window:

```bash
cd CareerPilot-AI/frontend
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Frontend URL:

`http://localhost:5173`

### 6. Launch CareerPilot AI

Open your browser and visit:

**http://localhost:5173**

You're ready to explore CareerPilot AI!

---

## 🧪 Testing

The project includes testing tools for frontend and backend validation.

**Backend**
- JUnit Jupiter
- Spring Boot Test
- MockMvc
- Mockito
- Spring Security Test
- H2 Database

**Frontend**
- Vitest
- React Testing Library
- Jest DOM
- jsdom

Run tests using the respective Maven and npm test scripts configured in each module.

---

## 🐳 Deployment

CareerPilot AI uses modern deployment technologies:

| Component | Platform |
|---|---|
| Frontend | Vercel |
| Backend | Render |
| Containerization | Docker |
| Production Database | TiDB Cloud |

---

## 📸 Screenshots

Add screenshots of your application here to showcase its interface and functionality.

Suggested screenshots:

- Career Dashboard
- AI Resume & ATS Studio
- Job Matching
- Skill Gap Analysis
- Learning Roadmaps
- AI Mock Interviews
- Job Application Tracker

Example:

```markdown
![CareerPilot Dashboard](docs/screenshots/dashboard.png)
```

---

## 🔒 Privacy & Security

CareerPilot AI is designed with a privacy-first approach.

- JWT-based authentication.
- BCrypt password hashing.
- Secure user-specific data access.
- Token revocation support.
- Protected REST API endpoints.
- Local AI inference using Ollama for privacy-conscious development.

Always configure production secrets securely and never commit `.env` files or API credentials.

---

## 🎯 Project Goals

CareerPilot AI aims to simplify the career development journey by bringing together:

- Intelligent resume optimization.
- Career-focused AI assistance.
- Job readiness analysis.
- Personalized skill development.
- Interview preparation.
- Application tracking.

The goal is to help professionals make informed career decisions and continuously improve their job readiness.

---

## 👨‍💻 Developer

**Barath Naidu**

Full Stack Developer | Java | Spring Boot | React | Generative AI

- GitHub: [@Barath-Naidu](https://github.com/Barath-Naidu)

---

<p align="center">
  <b>CareerPilot AI</b>
  <br/>
  Navigate Your Career. Accelerate Your Growth. 🚀
</p>

<p align="center">
  If you find this project interesting, consider giving it a ⭐ on GitHub!
</p>
