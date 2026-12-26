import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Briefcase,
  CheckCircle2,
  Compass,
  Cpu,
  Database,
  FileText,
  Kanban,
  Lock,
  MessageSquareCode,
  Moon,
  ShieldCheck,
  Sparkles,
  Sun,
  Target,
  TrendingUp,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { Badge, Button, Card, ProgressBar, ScoreRing } from '../components/ui';

export default function LandingPage() {
  const { isAuthenticated } = useAuth();
  const { theme, toggleTheme } = useTheme();

  return (
    <div className="min-h-screen bg-[var(--cp-bg)] text-[var(--cp-text)]">
      {/* Top Navigation */}
      <header className="sticky top-0 z-30 border-b border-[var(--cp-border)] bg-[var(--cp-bg)]/90 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-lg bg-[#153D32] flex items-center justify-center text-[#69C9A5]">
              <Sparkles className="h-4 w-4" />
            </div>
            <span className="text-base font-bold font-heading tracking-tight text-[var(--cp-text)]">
              CareerPilot <span className="text-[#16866A] dark:text-[#69C9A5]">AI</span>
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-[var(--cp-text-muted)]">
            <a href="#features" className="hover:text-[#16866A] transition-colors">
              Features
            </a>
            <a href="#resume-showcase" className="hover:text-[#16866A] transition-colors">
              Resume AI
            </a>
            <a href="#roadmap-showcase" className="hover:text-[#16866A] transition-colors">
              Roadmaps
            </a>
            <a href="#dashboard-preview" className="hover:text-[#16866A] transition-colors">
              Workspace
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            <button
              onClick={toggleTheme}
              aria-label="Toggle color theme"
              className="p-2 rounded-lg border border-[var(--cp-border)] bg-[var(--cp-surface)] text-[var(--cp-text-muted)] hover:text-[var(--cp-text)] cursor-pointer"
            >
              {theme === 'dark' ? <Sun className="h-4 w-4 text-[#D8B875]" /> : <Moon className="h-4 w-4" />}
            </button>
            {isAuthenticated ? (
              <Link to="/dashboard">
                <Button size="sm">
                  Open Dashboard <ArrowRight className="h-3.5 w-3.5" />
                </Button>
              </Link>
            ) : (
              <>
                <Link to="/login" className="hidden sm:inline-block">
                  <Button size="sm" variant="secondary">
                    Sign In
                  </Button>
                </Link>
                <Link to="/register">
                  <Button size="sm">
                    Get Started <ArrowRight className="h-3.5 w-3.5" />
                  </Button>
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* 1. Hero Section */}
      <section className="relative overflow-hidden pt-12 pb-16 sm:pt-20 sm:pb-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-6 space-y-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-[var(--cp-border)] bg-[var(--cp-surface-muted)] px-3.5 py-1.5 text-xs font-medium text-[var(--cp-text)]">
                <span className="h-2 w-2 rounded-full bg-[#16866A]" />
                Local-First Career Intelligence • Qwen 2.5 7B
              </div>

              <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight leading-[1.1] text-[var(--cp-text)] font-heading">
                Your Career. Your Next Move.{' '}
                <span className="text-[#16866A] dark:text-[#69C9A5]">Powered by AI.</span>
              </h1>

              <p className="text-base sm:text-lg text-[var(--cp-text-muted)] leading-relaxed max-w-xl">
                CareerPilot AI unifies ATS resume diagnostics, job description matching, skill gap roadmaps, mock interview coaching, and application tracking inside a calm, private workspace you control.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link to={isAuthenticated ? '/dashboard' : '/register'}>
                  <Button size="lg">
                    {isAuthenticated ? 'Go to Dashboard' : 'Start Your Workspace'}{' '}
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
                <Link to={isAuthenticated ? '/resumes' : '/login'}>
                  <Button size="lg" variant="secondary">
                    {isAuthenticated ? 'Analyze a Resume' : 'Sign In'}
                  </Button>
                </Link>
              </div>

              <div className="grid grid-cols-3 gap-4 pt-4 border-t border-[var(--cp-border)] max-w-lg">
                <div>
                  <p className="text-xs font-semibold text-[#16866A] dark:text-[#69C9A5]">100% Local AI</p>
                  <p className="text-xs text-[var(--cp-text-muted)] mt-0.5">Ollama Qwen 2.5 7B</p>
                </div>
                <div>
                  <p className="text-xs font-semibold text-[#16866A] dark:text-[#69C9A5]">PDFBox Engine</p>
                  <p className="text-xs text-[var(--cp-text-muted)] mt-0.5">Structured text parsing</p>
                </div>
                <div>
                  <p className="text-xs font-semibold text-[#16866A] dark:text-[#69C9A5]">MySQL Isolation</p>
                  <p className="text-xs text-[var(--cp-text-muted)] mt-0.5">Private per-user data</p>
                </div>
              </div>
            </div>

            {/* Hero Visual Composition */}
            <div className="lg:col-span-6">
              <div className="rounded-2xl bg-[#153D32] p-5 sm:p-6 text-[#F7F4EA] shadow-[0_24px_60px_rgba(21,61,50,0.22)] border border-white/10">
                <div className="flex items-center justify-between pb-4 border-b border-white/10">
                  <div className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full bg-[#E98B70]" />
                    <span className="h-2.5 w-2.5 rounded-full bg-[#D8B875]" />
                    <span className="h-2.5 w-2.5 rounded-full bg-[#69C9A5]" />
                    <span className="ml-2 text-xs font-medium text-[#B8CEC5]">
                      CareerPilot Workspace Preview
                    </span>
                  </div>
                  <span className="rounded-md bg-[#16866A]/40 px-2 py-0.5 text-[11px] font-medium text-[#69C9A5]">
                    Live Engine
                  </span>
                </div>

                <div className="grid sm:grid-cols-2 gap-4 mt-5">
                  <div className="rounded-xl bg-[#1B4B3E] p-4 border border-white/10 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-medium text-[#B8CEC5]">ATS Readiness</span>
                      <span className="text-xs font-semibold text-[#69C9A5]">PDFBox + AI</span>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="h-14 w-14 rounded-full border-4 border-[#69C9A5] flex items-center justify-center font-bold text-lg font-heading tabular-nums">
                        86
                      </div>
                      <div className="text-xs space-y-1 text-[#EFEBDD]">
                        <p className="font-semibold">Strong Backend Signal</p>
                        <p className="text-[#B8CEC5]">Keywords, impact bullets &amp; summary aligned</p>
                      </div>
                    </div>
                  </div>

                  <div className="rounded-xl bg-[#1B4B3E] p-4 border border-white/10 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-medium text-[#B8CEC5]">Role Alignment</span>
                      <span className="text-xs font-semibold text-[#D8B875]">Job Match</span>
                    </div>
                    <p className="text-2xl font-bold font-heading tabular-nums">
                      82% <span className="text-xs font-normal text-[#B8CEC5]">fit score</span>
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      <span className="rounded bg-[#16866A]/40 px-2 py-0.5 text-[11px] text-[#69C9A5]">
                        Java 25
                      </span>
                      <span className="rounded bg-[#16866A]/40 px-2 py-0.5 text-[11px] text-[#69C9A5]">
                        Spring Boot
                      </span>
                      <span className="rounded bg-[#E98B70]/25 px-2 py-0.5 text-[11px] text-[#E98B70]">
                        + Kubernetes
                      </span>
                    </div>
                  </div>
                </div>

                <div className="mt-4 rounded-xl bg-[#F7F4EA] text-[#252B28] p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#153D32]">
                      Active Learning Roadmap
                    </span>
                    <span className="text-xs font-semibold text-[#16866A] tabular-nums">
                      4 of 6 milestones
                    </span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-[#EFEBDD] overflow-hidden">
                    <div className="h-full w-2/3 rounded-full bg-[#69C9A5]" />
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#5C6560]">
                    <span>Next: System Design Caching Patterns</span>
                    <span className="font-medium text-[#153D32]">Interview Ready</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Trusted Career Intelligence Section */}
      <section className="py-12 border-y border-[var(--cp-border)] bg-[var(--cp-surface-muted)]/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
            <div className="max-w-md">
              <p className="text-xs font-bold uppercase tracking-widest text-[#16866A] dark:text-[#69C9A5]">
                Trusted Career Intelligence
              </p>
              <h2 className="mt-1 text-xl font-bold font-heading text-[var(--cp-text)]">
                Engineered for privacy, accuracy, and real execution
              </h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 flex-1">
              {[
                {
                  icon: Cpu,
                  title: 'Private Ollama Inference',
                  desc: 'Runs on your local Qwen 2.5 7B model without exposing resumes to third-party APIs.',
                },
                {
                  icon: Lock,
                  title: 'JWT + BCrypt Isolation',
                  desc: 'Every resume, interview, and application record is isolated strictly to your account.',
                },
                {
                  icon: Database,
                  title: 'Persistent MySQL Graph',
                  desc: 'Track real historical ATS gains, roadmap completions, and funnel conversion metrics.',
                },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.title} className="flex items-start gap-3">
                    <div className="rounded-lg bg-[#153D32] text-[#69C9A5] p-2 shrink-0">
                      <Icon className="h-4 w-4" />
                    </div>
                    <div>
                      <h3 className="text-sm font-semibold text-[var(--cp-text)] font-heading">
                        {item.title}
                      </h3>
                      <p className="text-xs text-[var(--cp-text-muted)] mt-0.5 leading-relaxed">
                        {item.desc}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 3. Platform Features */}
      <section id="features" className="py-16 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="max-w-2xl space-y-2">
            <Badge color="emerald">Complete Platform</Badge>
            <h2 className="text-2xl sm:text-3xl font-bold font-heading text-[var(--cp-text)]">
              Everything required from first draft to signed offer
            </h2>
            <p className="text-sm sm:text-base text-[var(--cp-text-muted)]">
              Six connected modules sharing context across your profile, resumes, target jobs, and interviews.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {[
              {
                icon: FileText,
                title: 'Resumes & ATS Studio',
                desc: 'Upload PDFs, extract clean text with Apache PDFBox, audit ATS compatibility, and rewrite weak bullets.',
                accent: 'emerald',
              },
              {
                icon: Briefcase,
                title: 'Job Description Matching',
                desc: 'Parse responsibilities and required skills from postings, then compute resume-to-role alignment scores.',
                accent: 'mint',
              },
              {
                icon: Target,
                title: 'Skill Gap Radar',
                desc: 'Detect missing competencies automatically from job matches or run targeted role gap audits.',
                accent: 'coral',
              },
              {
                icon: Compass,
                title: 'Personalized Roadmaps',
                desc: 'Turn open skill gaps into phased learning plans with time estimates and progress tracking.',
                accent: 'sand',
              },
              {
                icon: MessageSquareCode,
                title: 'AI Mock Interviews',
                desc: 'Practice technical, behavioral, or system design questions with instant rubric-based scoring.',
                accent: 'emerald',
              },
              {
                icon: Kanban,
                title: 'Application Tracker',
                desc: 'Organize applications across stages and monitor response, interview, and offer conversion rates.',
                accent: 'coral',
              },
            ].map((f) => {
              const Icon = f.icon;
              return (
                <Card key={f.title} className="p-6 space-y-3 hover:border-[var(--cp-border-strong)]">
                  <div className="h-10 w-10 rounded-lg bg-[var(--cp-surface-muted)] text-[#16866A] dark:text-[#69C9A5] flex items-center justify-center">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="text-base font-bold font-heading text-[var(--cp-text)]">{f.title}</h3>
                  <p className="text-sm text-[var(--cp-text-muted)] leading-relaxed">{f.desc}</p>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. AI Resume Analysis Showcase */}
      <section id="resume-showcase" className="py-16 border-t border-[var(--cp-border)] bg-[var(--cp-surface-muted)]/45">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-5 space-y-4">
            <Badge color="sand">AI Resume Analysis</Badge>
            <h2 className="text-2xl sm:text-3xl font-bold font-heading text-[var(--cp-text)]">
              Uncover ATS bottlenecks before you hit apply
            </h2>
            <p className="text-sm sm:text-base text-[var(--cp-text-muted)] leading-relaxed">
              Every uploaded PDF is parsed locally and scored across structure, keyword density, and quantified achievement impact—with concrete bullet rewrites grounded strictly in your real experience.
            </p>
            <ul className="space-y-2.5 text-sm text-[var(--cp-text)]">
              {[
                'ATS Compatibility & Overall Quality rings',
                'Detected technical keywords & missing signals',
                'Before-and-after bullet point rewrites',
              ].map((pt) => (
                <li key={pt} className="flex items-center gap-2.5">
                  <CheckCircle2 className="h-4 w-4 text-[#16866A] shrink-0" />
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-7">
            <Card className="p-6 space-y-5">
              <div className="flex flex-wrap items-center gap-6 rounded-xl bg-[var(--cp-surface-muted)] p-4">
                <ScoreRing score={88} label="ATS Score" />
                <ScoreRing score={84} label="Impact Score" />
                <div className="flex-1 min-w-[200px] space-y-1.5">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-[var(--cp-text)]">Audit Summary</span>
                    <Badge color="emerald">qwen2.5:7b</Badge>
                  </div>
                  <p className="text-xs text-[var(--cp-text-muted)] leading-relaxed">
                    Strong backend architecture ownership and database optimization metrics. Adding cloud deployment KPIs will boost senior role alignment.
                  </p>
                </div>
              </div>
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="rounded-lg border border-[#16866A]/25 bg-[#69C9A5]/10 p-3.5 space-y-1.5">
                  <p className="text-xs font-semibold text-[#153D32] dark:text-[#69C9A5]">
                    Detected Keywords
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {['Java 25', 'Spring Boot', 'MySQL', 'JWT', 'REST APIs'].map((k) => (
                      <Badge key={k} color="emerald">
                        {k}
                      </Badge>
                    ))}
                  </div>
                </div>
                <div className="rounded-lg border border-[#E98B70]/30 bg-[#E98B70]/10 p-3.5 space-y-1.5">
                  <p className="text-xs font-semibold text-[#9E4229] dark:text-[#E98B70]">
                    Recommended Bullet Upgrade
                  </p>
                  <p className="text-xs text-[var(--cp-text-muted)]">
                    &ldquo;Reduced P95 query latency by 38% across 14 JPA entities via composite indexing.&rdquo;
                  </p>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </section>

      {/* 5. Job Matching Showcase */}
      <section className="py-16 border-t border-[var(--cp-border)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 order-2 lg:order-1">
            <Card className="p-6 space-y-4">
              <div className="flex items-center justify-between border-b border-[var(--cp-border)] pb-3">
                <div>
                  <p className="text-sm font-bold font-heading text-[var(--cp-text)]">
                    Senior Backend Engineer
                  </p>
                  <p className="text-xs text-[var(--cp-text-muted)]">
                    Matched against Primary Resume
                  </p>
                </div>
                <Badge color="emerald">82% Match</Badge>
              </div>
              <ProgressBar value={82} label="Skill & Requirement Coverage" accent="emerald" />
              <div className="grid sm:grid-cols-2 gap-4 pt-1">
                <div>
                  <p className="text-xs font-semibold text-[#16866A] dark:text-[#69C9A5] mb-2">
                    Matched Skills
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {['Spring Security', 'MySQL', 'API Design', 'Unit Testing'].map((s) => (
                      <Badge key={s} color="mint">
                        {s}
                      </Badge>
                    ))}
                  </div>
                </div>
                <div>
                  <p className="text-xs font-semibold text-[#B9563B] dark:text-[#E98B70] mb-2">
                    Synced to Skill Gaps
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {['Kubernetes', 'Kafka Streams'].map((s) => (
                      <Badge key={s} color="coral">
                        {s}
                      </Badge>
                    ))}
                  </div>
                </div>
              </div>
            </Card>
          </div>

          <div className="lg:col-span-5 order-1 lg:order-2 space-y-4">
            <Badge color="coral">Job Matching</Badge>
            <h2 className="text-2xl sm:text-3xl font-bold font-heading text-[var(--cp-text)]">
              Compare your resume against any job description
            </h2>
            <p className="text-sm sm:text-base text-[var(--cp-text-muted)] leading-relaxed">
              Paste a role description to extract requirements automatically, score your alignment, and push missing skills directly into your Skill Gap tracker with one click.
            </p>
          </div>
        </div>
      </section>

      {/* 6. Personalized Learning Roadmap & 7. AI Interview Preparation Showcase */}
      <section id="roadmap-showcase" className="py-16 border-t border-[var(--cp-border)] bg-[var(--cp-surface-muted)]/45">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-2 gap-8">
          {/* 6. Learning Roadmap */}
          <Card className="p-6 space-y-5">
            <div className="space-y-2">
              <Badge color="mint">Personalized Learning Roadmaps</Badge>
              <h3 className="text-xl font-bold font-heading text-[var(--cp-text)]">
                Turn skill gaps into weekly milestones
              </h3>
              <p className="text-xs sm:text-sm text-[var(--cp-text-muted)]">
                AI builds phased study plans tailored to your target role, complete with estimated hours and interactive completion tracking.
              </p>
            </div>
            <ProgressBar value={67} label="Distributed Systems Mastery" accent="mint" />
            <div className="space-y-2.5">
              {[
                { phase: '1. Containerization & Docker Multi-Stage Builds', hours: '4h', done: true },
                { phase: '2. Event-Driven Patterns with Kafka', hours: '8h', done: true },
                { phase: '3. Kubernetes Deployments & Health Probes', hours: '6h', done: false },
              ].map((step) => (
                <div
                  key={step.phase}
                  className="flex items-center justify-between rounded-lg border border-[var(--cp-border)] bg-[var(--cp-bg)] px-3.5 py-2.5 text-xs"
                >
                  <span className={step.done ? 'line-through text-[var(--cp-text-subtle)]' : 'font-medium text-[var(--cp-text)]'}>
                    {step.phase}
                  </span>
                  <Badge color={step.done ? 'mint' : 'sand'}>{step.done ? 'Done' : step.hours}</Badge>
                </div>
              ))}
            </div>
          </Card>

          {/* 7. AI Interview Preparation */}
          <Card className="p-6 space-y-5">
            <div className="space-y-2">
              <Badge color="coral">AI Interview Preparation</Badge>
              <h3 className="text-xl font-bold font-heading text-[var(--cp-text)]">
                Practice real interviews with instant grading
              </h3>
              <p className="text-xs sm:text-sm text-[var(--cp-text-muted)]">
                Generate mixed, technical, behavioral, or system design sessions and receive structured feedback on strengths and blind spots.
              </p>
            </div>
            <div className="rounded-xl bg-[var(--cp-surface-muted)] p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#16866A] dark:text-[#69C9A5]">
                  Question 2 • System Design
                </span>
                <Badge color="emerald">Scored 89/100</Badge>
              </div>
              <p className="text-sm font-semibold text-[var(--cp-text)]">
                How would you design idempotent payment webhook processing under high retry load?
              </p>
              <p className="text-xs text-[var(--cp-text-muted)] leading-relaxed border-t border-[var(--cp-border)] pt-2.5">
                <strong className="text-[var(--cp-text)]">AI Feedback:</strong> Clear explanation of unique idempotency keys and database constraints. Expand on dead-letter queue backoff strategies.
              </p>
            </div>
          </Card>
        </div>
      </section>

      {/* 8. Dashboard Preview */}
      <section id="dashboard-preview" className="py-16 sm:py-20 border-t border-[var(--cp-border)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <Badge color="forest">Command Center</Badge>
            <h2 className="text-2xl sm:text-3xl font-bold font-heading text-[var(--cp-text)]">
              A calm, structured workspace built for momentum
            </h2>
            <p className="text-sm sm:text-base text-[var(--cp-text-muted)]">
              Track profile completeness, ATS scores, learning progress, interview readiness, and application stages from one unified dashboard.
            </p>
          </div>

          <div className="rounded-2xl border border-[var(--cp-border-strong)] bg-[var(--cp-surface)] overflow-hidden shadow-[0_20px_50px_rgba(21,61,50,0.08)] grid md:grid-cols-12">
            <div className="md:col-span-3 bg-[#153D32] text-[#F7F4EA] p-5 space-y-3">
              <div className="flex items-center gap-2 pb-3 border-b border-white/10">
                <Sparkles className="h-4 w-4 text-[#69C9A5]" />
                <span className="text-sm font-bold font-heading">CareerPilot AI</span>
              </div>
              {['Dashboard', 'Resumes & ATS', 'Job Matching', 'Skill Gaps', 'Roadmaps', 'Mock Interviews', 'Applications'].map(
                (nav, idx) => (
                  <div
                    key={nav}
                    className={`rounded-lg px-3 py-1.5 text-xs font-medium ${
                      idx === 0 ? 'bg-[#16866A] text-[#F7F4EA]' : 'text-[#B8CEC5]'
                    }`}
                  >
                    {nav}
                  </div>
                )
              )}
            </div>
            <div className="md:col-span-9 p-6 bg-[var(--cp-bg)] space-y-4">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {[
                  { label: 'Profile Ready', val: '90%' },
                  { label: 'Latest ATS', val: '86/100' },
                  { label: 'Avg Match', val: '82%' },
                  { label: 'Interviews', val: '88/100' },
                ].map((m) => (
                  <div
                    key={m.label}
                    className="rounded-xl border border-[var(--cp-border)] bg-[var(--cp-surface)] p-3.5"
                  >
                    <p className="text-[11px] uppercase tracking-wider text-[var(--cp-text-subtle)] font-semibold">
                      {m.label}
                    </p>
                    <p className="text-lg font-bold font-heading text-[var(--cp-text)] mt-1 tabular-nums">
                      {m.val}
                    </p>
                  </div>
                ))}
              </div>
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="rounded-xl border border-[var(--cp-border)] bg-[var(--cp-surface)] p-4 space-y-2.5">
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span>Application Pipeline</span>
                    <TrendingUp className="h-4 w-4 text-[#16866A]" />
                  </div>
                  <div className="flex items-end gap-2 h-20 pt-2">
                    {[35, 65, 45, 80, 30].map((h, i) => (
                      <div
                        key={i}
                        className="flex-1 rounded-t-md"
                        style={{
                          height: `${h}%`,
                          backgroundColor: i === 3 ? '#16866A' : i === 4 ? '#E98B70' : '#69C9A5',
                        }}
                      />
                    ))}
                  </div>
                </div>
                <div className="rounded-xl border border-[var(--cp-border)] bg-[var(--cp-surface-muted)] p-4 space-y-2.5">
                  <p className="text-xs font-semibold text-[var(--cp-text)]">Recent Activity</p>
                  <div className="space-y-2 text-xs text-[var(--cp-text-muted)]">
                    <p>• Analyzed primary resume with Qwen 2.5 7B</p>
                    <p>• Completed 2 roadmap tasks in Distributed Systems</p>
                    <p>• Moved application to Interview stage</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 9. Final Call-to-Action */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="rounded-2xl bg-[#153D32] text-[#F7F4EA] p-8 sm:p-12 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6 border border-white/10">
            <div className="max-w-xl space-y-2.5">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#D8B875]">
                <ShieldCheck className="h-4 w-4" /> Ready when you are
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold font-heading">
                Take control of your next career milestone
              </h2>
              <p className="text-sm text-[#B8CEC5]">
                Create your workspace and run your first local AI resume audit in under a minute.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link to={isAuthenticated ? '/dashboard' : '/register'}>
                <Button size="lg">
                  {isAuthenticated ? 'Open Dashboard' : 'Create Free Account'}{' '}
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link to="/login">
                <Button size="lg" variant="coral">
                  Sign In
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 10. Professional Footer */}
      <footer className="border-t border-[var(--cp-border)] bg-[var(--cp-surface-muted)]/60 py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-[#16866A]" />
              <span className="text-sm font-bold font-heading text-[var(--cp-text)]">
                CareerPilot AI
              </span>
            </div>
            <p className="text-xs text-[var(--cp-text-muted)]">
              Spring Boot 4.2 • React + Vite • MySQL • Local Ollama (Qwen 2.5 7B)
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-5 text-xs font-medium text-[var(--cp-text-muted)]">
            <Link to="/login" className="hover:text-[#16866A]">
              Sign In
            </Link>
            <Link to="/register" className="hover:text-[#16866A]">
              Register
            </Link>
            <Link to="/dashboard" className="hover:text-[#16866A]">
              Dashboard
            </Link>
            <Link to="/resumes" className="hover:text-[#16866A]">
              Resume Studio
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
