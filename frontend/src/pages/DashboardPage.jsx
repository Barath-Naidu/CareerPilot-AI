import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  Briefcase,
  CheckCircle2,
  Clock,
  Compass,
  FileText,
  Kanban,
  MessageSquareCode,
  Sparkles,
  Target,
  UserCheck,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import api, { extractErrorMessage } from '../api/client';
import { useAuth } from '../context/AuthContext';
import {
  Alert,
  Badge,
  Button,
  Card,
  EmptyState,
  ProgressBar,
  ScoreRing,
  Skeleton,
  StatCard,
} from '../components/ui';

const PIPELINE_COLORS = {
  SAVED: '#8B928D',
  APPLIED: '#16866A',
  SCREENING: '#69C9A5',
  INTERVIEW: '#D8B875',
  OFFER: '#153D32',
  REJECTED: '#E98B70',
};

function computeProfileCompletion(profile) {
  if (!profile) return { percent: 0, missing: [] };
  const checks = [
    { label: 'Headline', ok: Boolean(profile.headline?.trim()) },
    { label: 'Target role', ok: Boolean(profile.targetRole?.trim()) },
    { label: 'Summary', ok: Boolean(profile.summary?.trim()) },
    { label: 'Location', ok: Boolean(profile.location?.trim()) },
    { label: 'Work experience', ok: (profile.experience?.length || 0) > 0 },
    { label: 'Education', ok: (profile.education?.length || 0) > 0 },
    { label: 'Skills', ok: (profile.skills?.length || 0) > 0 },
  ];
  const done = checks.filter((c) => c.ok).length;
  return {
    percent: Math.round((done / checks.length) * 100),
    missing: checks.filter((c) => !c.ok).map((c) => c.label),
  };
}

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

export default function DashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [profile, setProfile] = useState(null);
  const [roadmaps, setRoadmaps] = useState([]);
  const [interviews, setInterviews] = useState([]);
  const [applications, setApplications] = useState([]);
  const [resumes, setResumes] = useState([]);
  const [matches, setMatches] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    Promise.all([
      api.get('/dashboard'),
      api.get('/profile'),
      api.get('/roadmaps'),
      api.get('/interviews'),
      api.get('/applications'),
      api.get('/resumes'),
      api.get('/jobs/matches'),
    ])
      .then(([dashRes, profRes, rmRes, intRes, appRes, resRes, matchRes]) => {
        if (!active) return;
        setStats(dashRes.data);
        setProfile(profRes.data);
        setRoadmaps(rmRes.data);
        setInterviews(intRes.data);
        setApplications(appRes.data);
        setResumes(resRes.data);
        setMatches(matchRes.data);
      })
      .catch((err) => {
        if (active) setError(extractErrorMessage(err, 'Failed to load dashboard metrics'));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-44" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-28" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <Skeleton className="lg:col-span-7 h-80" />
          <Skeleton className="lg:col-span-5 h-80" />
        </div>
      </div>
    );
  }

  if (error) {
    return <Alert message={error} />;
  }

  const profileCompletion = computeProfileCompletion(profile);
  const pipelineData = Object.entries(stats?.applicationStatusBreakdown || {}).map(
    ([status, count]) => ({
      status,
      count,
      fill: PIPELINE_COLORS[status] || '#16866A',
    })
  );

  const scoreTrend = (stats?.atsScoreTrend || []).map((p, idx) => ({
    name: p.date || `#${idx + 1}`,
    score: p.score,
    label: p.label,
  }));
  const matchTrend = (stats?.matchScoreTrend || []).map((p, idx) => ({
    name: p.date || `#${idx + 1}`,
    score: p.score,
    label: p.label,
  }));
  const activeTrend = scoreTrend.length >= matchTrend.length ? scoreTrend : matchTrend;
  const trendTitle =
    scoreTrend.length >= matchTrend.length ? 'ATS Evaluation Trend' : 'Job Match Score Trend';

  // Build real chronological recent activity from persisted entities
  const recentActivities = [
    ...resumes.map((r) => ({
      id: `res-${r.id}`,
      type: 'Resume',
      title: `Uploaded "${r.title}"`,
      meta: r.latestAnalysis ? `ATS Score ${r.latestAnalysis.atsScore}/100` : 'PDF extracted',
      date: r.uploadedAt,
      to: '/resumes',
      dot: '#16866A',
    })),
    ...matches.map((m) => ({
      id: `match-${m.id}`,
      type: 'Match',
      title: `Matched "${m.resumeTitle}" to ${m.jobTitle}`,
      meta: `${m.company} • ${m.matchScore}% alignment`,
      date: m.createdAt,
      to: '/jobs',
      dot: '#69C9A5',
    })),
    ...interviews.map((i) => ({
      id: `int-${i.id}`,
      type: 'Interview',
      title: `${i.interviewType} mock interview: ${i.targetRole}`,
      meta: i.overallScore != null ? `Scored ${i.overallScore}/100` : 'In progress',
      date: i.createdAt,
      to: '/interviews',
      dot: '#D8B875',
    })),
    ...applications.map((a) => ({
      id: `app-${a.id}`,
      type: 'Application',
      title: `${a.roleTitle} at ${a.company}`,
      meta: `Stage: ${a.status}`,
      date: a.updatedAt || a.createdAt,
      to: '/applications',
      dot: '#E98B70',
    })),
  ]
    .filter((item) => item.date)
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, 6);

  const firstName = (user?.fullName || 'Pilot').split(' ')[0];
  const topInterview = interviews.find((i) => i.status === 'IN_PROGRESS') || interviews[0];
  const activeRoadmap = roadmaps[0];

  return (
    <div className="space-y-6">
      {/* Hero Feature Panel: Personalized Welcome + Profile Completion + Resume Readiness */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <Card variant="forest" className="lg:col-span-8 p-6 sm:p-7 flex flex-col justify-between gap-6">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
            <div className="space-y-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-[#D8B875]">
                <Sparkles className="h-3.5 w-3.5" />
                {profile?.targetRole
                  ? `Target: ${profile.targetRole}`
                  : 'CareerPilot AI Command Center'}
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold font-heading tracking-tight text-[#F7F4EA]">
                {getGreeting()}, {firstName}.
              </h2>
              <p className="text-sm text-[#B8CEC5] max-w-xl">
                {stats?.openSkillGapsCount > 0
                  ? `You have ${stats.openSkillGapsCount} open skill gap(s) and ${stats.applicationCount} tracked application(s). Keep your momentum moving forward.`
                  : 'Your workspace is ready. Upload a resume, match a role, or run a mock interview with Qwen 2.5 7B.'}
              </p>
            </div>
            <div className="flex flex-wrap gap-2 shrink-0">
              <Link to="/resumes">
                <Button size="sm">
                  Upload Resume <ArrowUpRight className="h-3.5 w-3.5" />
                </Button>
              </Link>
              <Link to="/interviews">
                <Button size="sm" variant="coral">
                  Mock Interview
                </Button>
              </Link>
            </div>
          </div>

          {/* Profile Completion Strip */}
          <div className="rounded-xl bg-[#1B4B3E] border border-white/10 p-4 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="flex items-center gap-1.5 font-semibold text-[#F7F4EA]">
                <UserCheck className="h-4 w-4 text-[#69C9A5]" />
                Profile Completion
              </span>
              <div className="flex items-center gap-3">
                <span className="font-bold text-[#69C9A5] tabular-nums">
                  {profileCompletion.percent}%
                </span>
                <Link
                  to="/profile"
                  className="text-[#D8B875] hover:underline font-medium"
                >
                  {profileCompletion.percent < 100 ? 'Complete Profile' : 'Edit Profile'}
                </Link>
              </div>
            </div>
            <div className="h-2 w-full rounded-full bg-black/25 overflow-hidden">
              <div
                className="h-full rounded-full bg-[#69C9A5] transition-all duration-500"
                style={{ width: `${profileCompletion.percent}%` }}
              />
            </div>
            {profileCompletion.missing.length > 0 && (
              <p className="text-[11px] text-[#B8CEC5]">
                Missing: {profileCompletion.missing.join(', ')}
              </p>
            )}
          </div>
        </Card>

        {/* Resume Score Highlight Card */}
        <Card variant="cream" className="lg:col-span-4 p-6 flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-[var(--cp-text-subtle)]">
                Resume Readiness
              </p>
              <h3 className="text-base font-bold font-heading text-[var(--cp-text)] mt-0.5">
                Latest ATS Score
              </h3>
            </div>
            <Link to="/resumes" className="text-xs font-semibold text-[#16866A] hover:underline">
              Open Studio
            </Link>
          </div>

          <div className="flex items-center gap-5 py-1">
            <ScoreRing score={stats?.latestAtsScore ?? 0} label="ATS Score" size={92} />
            <div className="space-y-1.5 text-xs">
              <p className="font-semibold text-[var(--cp-text)]">
                {stats?.resumeCount ?? 0} Resume(s) Stored
              </p>
              <p className="text-[var(--cp-text-muted)] leading-relaxed">
                {stats?.latestAtsScore != null
                  ? stats.latestAtsScore >= 75
                    ? 'Strong ATS structure and keyword coverage.'
                    : 'Run AI Rewrite in Resume Studio to raise your score.'
                  : 'Upload a PDF resume to calculate your first ATS score.'}
              </p>
            </div>
          </div>

          <Link to="/resumes" className="block">
            <Button variant="secondary" size="sm" className="w-full">
              <FileText className="h-3.5 w-3.5" /> Manage &amp; Analyze Resumes
            </Button>
          </Link>
        </Card>
      </div>

      {/* Compact Metric Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Job Match Avg"
          value={stats?.averageMatchScore != null ? `${stats.averageMatchScore}%` : '—'}
          subtitle={`${stats?.matchCount ?? 0} matches across ${stats?.jobCount ?? 0} jobs`}
          icon={Briefcase}
          accent="emerald"
        />
        <StatCard
          title="Skill Gaps"
          value={`${stats?.openSkillGapsCount ?? 0} open`}
          subtitle={`${stats?.resolvedSkillGapsCount ?? 0} resolved • ${(profile?.skills || []).length} profile skills`}
          icon={Target}
          accent="coral"
        />
        <StatCard
          title="Learning Progress"
          value={`${stats?.averageRoadmapProgress ?? 0}%`}
          subtitle={`${stats?.completedTasksCount ?? 0}/${stats?.totalTasksCount ?? 0} tasks done`}
          icon={Compass}
          accent="mint"
        />
        <StatCard
          title="Interview Score"
          value={stats?.averageInterviewScore != null ? `${stats.averageInterviewScore}/100` : `${stats?.interviewCount ?? 0} sessions`}
          subtitle={`${stats?.interviewCount ?? 0} mock session(s)`}
          icon={MessageSquareCode}
          accent="sand"
        />
      </div>

      {/* Middle Row: Application Analytics Chart + Skills & Learning Progress */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <Card className="lg:col-span-7 p-5 sm:p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold font-heading text-[var(--cp-text)]">
                Job Application Statistics
              </h3>
              <p className="text-xs text-[var(--cp-text-muted)]">
                {stats?.applicationCount ?? 0} tracked applications across hiring stages
              </p>
            </div>
            <Link to="/applications" className="text-xs font-semibold text-[#16866A] hover:underline">
              View Tracker
            </Link>
          </div>
          {stats?.applicationCount > 0 ? (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={pipelineData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--cp-chart-grid)" />
                  <XAxis dataKey="status" tick={{ fontSize: 11, fill: 'var(--cp-text-muted)' }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: 'var(--cp-text-muted)' }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'var(--cp-tooltip-bg)',
                      borderColor: 'rgba(255,255,255,0.12)',
                      borderRadius: '10px',
                      color: 'var(--cp-tooltip-text)',
                      fontSize: '12px',
                    }}
                  />
                  <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                    {pipelineData.map((entry) => (
                      <Cell key={entry.status} fill={entry.fill} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <EmptyState
              icon={Kanban}
              title="No applications tracked yet"
              description="Log your job applications to visualize stage funnel conversion."
              action={
                <Link to="/applications">
                  <Button size="sm">Track First Application</Button>
                </Link>
              }
            />
          )}
        </Card>

        {/* Skills Overview & Learning Progress */}
        <div className="lg:col-span-5 space-y-5">
          <Card className="p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold font-heading text-[var(--cp-text)]">
                Skills Overview
              </h3>
              <Link to="/profile" className="text-xs font-semibold text-[#16866A] hover:underline">
                Manage Skills
              </Link>
            </div>
            {(profile?.skills || []).length === 0 ? (
              <p className="text-xs text-[var(--cp-text-muted)]">
                No skills added to your profile yet. Add your core stack in Profile &amp; Skills.
              </p>
            ) : (
              <div className="flex flex-wrap gap-1.5">
                {profile.skills.slice(0, 10).map((sk) => (
                  <Badge key={sk.id} color={sk.proficiencyLevel === 'EXPERT' ? 'emerald' : 'cream'}>
                    {sk.name} • {sk.proficiencyLevel}
                  </Badge>
                ))}
              </div>
            )}
            <div className="flex items-center justify-between pt-2 border-t border-[var(--cp-border)] text-xs">
              <span className="text-[var(--cp-text-muted)]">
                Open gaps: <strong className="text-[#B9563B] dark:text-[#E98B70]">{stats?.openSkillGapsCount ?? 0}</strong>
              </span>
              <Link to="/skill-gaps" className="font-semibold text-[#16866A] hover:underline">
                Audit Gaps →
              </Link>
            </div>
          </Card>

          <Card className="p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold font-heading text-[var(--cp-text)]">
                Learning Progress
              </h3>
              <Link to="/roadmaps" className="text-xs font-semibold text-[#16866A] hover:underline">
                Roadmaps
              </Link>
            </div>
            {activeRoadmap ? (
              <div className="space-y-3">
                <div>
                  <p className="text-xs font-semibold text-[var(--cp-text)]">
                    {activeRoadmap.title}
                  </p>
                  <p className="text-[11px] text-[var(--cp-text-muted)]">
                    {activeRoadmap.targetRole} • ~{activeRoadmap.estimatedWeeks} weeks
                  </p>
                </div>
                <ProgressBar
                  value={activeRoadmap.progressPercentage}
                  label={`${stats?.completedTasksCount ?? 0} of ${stats?.totalTasksCount ?? 0} total tasks completed`}
                  accent="mint"
                />
              </div>
            ) : (
              <div className="space-y-2.5">
                <p className="text-xs text-[var(--cp-text-muted)]">
                  Generate a personalized Qwen 2.5 7B roadmap based on your target role.
                </p>
                <Link to="/roadmaps">
                  <Button size="sm" variant="secondary">
                    Generate Roadmap
                  </Button>
                </Link>
              </div>
            )}
          </Card>
        </div>
      </div>

      {/* Bottom Row: Score Trend + Interview Prep + Recent Activity Timeline */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <Card className="lg:col-span-5 p-5 sm:p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold font-heading text-[var(--cp-text)]">
                {trendTitle}
              </h3>
              <p className="text-xs text-[var(--cp-text-muted)]">Historical AI evaluation curve</p>
            </div>
          </div>
          {activeTrend.length > 0 ? (
            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={activeTrend}>
                  <defs>
                    <linearGradient id="emeraldGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#16866A" stopOpacity={0.35} />
                      <stop offset="95%" stopColor="#16866A" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--cp-chart-grid)" />
                  <XAxis dataKey="name" tick={{ fontSize: 11, fill: 'var(--cp-text-muted)' }} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: 'var(--cp-text-muted)' }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'var(--cp-tooltip-bg)',
                      borderColor: 'rgba(255,255,255,0.12)',
                      borderRadius: '10px',
                      color: 'var(--cp-tooltip-text)',
                      fontSize: '12px',
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="score"
                    stroke="#16866A"
                    strokeWidth={2.5}
                    fillOpacity={1}
                    fill="url(#emeraldGrad)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <EmptyState
              icon={FileText}
              title="No AI scores yet"
              description="Run an ATS analysis or job match to plot your score trajectory."
            />
          )}
        </Card>

        {/* Interview Prep Spotlight */}
        <Card variant="cream" className="lg:col-span-3 p-5 flex flex-col justify-between gap-4">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Badge color="sand">Interview Prep</Badge>
              <MessageSquareCode className="h-4 w-4 text-[#16866A]" />
            </div>
            <h3 className="text-sm font-bold font-heading text-[var(--cp-text)]">
              {topInterview ? topInterview.targetRole : 'Practice Mock Interviews'}
            </h3>
            {topInterview ? (
              <div className="space-y-2 text-xs text-[var(--cp-text-muted)]">
                <p>
                  {topInterview.interviewType} • {topInterview.difficulty}
                </p>
                <div className="flex items-center gap-2">
                  <Badge color={topInterview.status === 'COMPLETED' ? 'mint' : 'coral'}>
                    {topInterview.status === 'COMPLETED'
                      ? `Score: ${topInterview.overallScore}/100`
                      : 'In Progress'}
                  </Badge>
                </div>
                <p className="line-clamp-3 leading-relaxed">
                  {topInterview.overallFeedback ||
                    `${topInterview.questions?.filter((q) => q.userAnswer).length || 0} of ${topInterview.questions?.length || 0} questions answered.`}
                </p>
              </div>
            ) : (
              <p className="text-xs text-[var(--cp-text-muted)] leading-relaxed">
                Start an AI-guided mock interview tailored to your target role and resume.
              </p>
            )}
          </div>
          <Link to="/interviews">
            <Button size="sm" className="w-full">
              {topInterview?.status === 'IN_PROGRESS' ? 'Resume Interview' : 'Start Session'}
            </Button>
          </Link>
        </Card>

        {/* Recent Activities Timeline */}
        <Card className="lg:col-span-4 p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold font-heading text-[var(--cp-text)] flex items-center gap-2">
              <Clock className="h-4 w-4 text-[#16866A]" />
              Recent Activities
            </h3>
          </div>
          {recentActivities.length === 0 ? (
            <p className="text-xs text-[var(--cp-text-muted)] py-6 text-center">
              Your recent uploads, matches, interviews, and applications will appear here.
            </p>
          ) : (
            <div className="relative space-y-4 pl-4 before:absolute before:left-[5px] before:top-1.5 before:bottom-1.5 before:w-px before:bg-[var(--cp-border)]">
              {recentActivities.map((act) => (
                <Link
                  key={act.id}
                  to={act.to}
                  className="relative block group"
                >
                  <span
                    className="absolute -left-[15px] top-1.5 h-2.5 w-2.5 rounded-full ring-2 ring-[var(--cp-surface)]"
                    style={{ backgroundColor: act.dot }}
                  />
                  <p className="text-xs font-semibold text-[var(--cp-text)] group-hover:text-[#16866A] transition-colors truncate">
                    {act.title}
                  </p>
                  <p className="text-[11px] text-[var(--cp-text-muted)]">{act.meta}</p>
                </Link>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
