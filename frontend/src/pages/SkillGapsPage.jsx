import { useEffect, useState } from 'react';
import { Plus, Sparkles, Target, Trash2 } from 'lucide-react';
import api, { extractErrorMessage } from '../api/client';
import {
  Alert,
  Badge,
  Button,
  Card,
  EmptyState,
  Input,
  PageHeader,
  Select,
  Skeleton,
} from '../components/ui';

const PRIORITY_COLORS = {
  HIGH: 'coral',
  MEDIUM: 'sand',
  LOW: 'mint',
};

export default function SkillGapsPage() {
  const [gaps, setGaps] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [resumes, setResumes] = useState([]);
  const [statusFilter, setStatusFilter] = useState('');

  const [analyzeForm, setAnalyzeForm] = useState({
    targetRole: '',
    jobId: '',
    resumeId: '',
  });
  const [manualForm, setManualForm] = useState({
    skillName: '',
    targetRole: '',
    priority: 'MEDIUM',
    recommendation: '',
  });

  const [loading, setLoading] = useState(true);
  const [analyzing, setAnalyzing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const loadData = async (filter = statusFilter) => {
    try {
      const [gapsRes, jobsRes, resumesRes] = await Promise.all([
        api.get('/skill-gaps', { params: filter ? { status: filter } : {} }),
        api.get('/jobs'),
        api.get('/resumes'),
      ]);
      setGaps(gapsRes.data);
      setJobs(jobsRes.data);
      setResumes(resumesRes.data);
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleFilterChange = async (val) => {
    setStatusFilter(val);
    await loadData(val);
  };

  const handleAnalyze = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setAnalyzing(true);
    try {
      const res = await api.post('/skill-gaps/analyze', {
        targetRole: analyzeForm.targetRole,
        jobId: analyzeForm.jobId ? Number(analyzeForm.jobId) : null,
        resumeId: analyzeForm.resumeId ? Number(analyzeForm.resumeId) : null,
      });
      setSuccess(`Identified ${res.data.length} skill gap(s) for ${analyzeForm.targetRole}.`);
      await loadData();
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setAnalyzing(false);
    }
  };

  const handleManualAdd = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      await api.post('/skill-gaps', manualForm);
      setManualForm({ skillName: '', targetRole: '', priority: 'MEDIUM', recommendation: '' });
      setSuccess('Skill gap added.');
      await loadData();
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleStatusChange = async (id, nextStatus) => {
    try {
      await api.patch(`/skill-gaps/${id}`, { status: nextStatus });
      await loadData();
    } catch (err) {
      setError(extractErrorMessage(err));
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/skill-gaps/${id}`);
      await loadData();
    } catch (err) {
      setError(extractErrorMessage(err));
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Skill Gap Analysis"
        description="Compare your profile and resume against target roles to pinpoint and resolve skill gaps."
        actions={
          <div className="w-44">
            <Select value={statusFilter} onChange={(e) => handleFilterChange(e.target.value)}>
              <option value="">All Statuses</option>
              <option value="OPEN">Open</option>
              <option value="IN_PROGRESS">In Progress</option>
              <option value="RESOLVED">Resolved</option>
            </Select>
          </div>
        }
      />

      <Alert message={error} onDismiss={() => setError('')} />
      <Alert type="success" message={success} onDismiss={() => setSuccess('')} />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card variant="forest" className="p-5 sm:p-6">
          <h3 className="text-sm font-bold font-heading text-[#F7F4EA] mb-3 flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-[#69C9A5]" />
            AI Skill Gap Audit
          </h3>
          <form onSubmit={handleAnalyze} className="space-y-3">
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-[#EFEBDD]">Target Role</label>
              <input
                required
                placeholder="e.g. Staff Backend Engineer"
                value={analyzeForm.targetRole}
                onChange={(e) => setAnalyzeForm({ ...analyzeForm, targetRole: e.target.value })}
                className="w-full rounded-lg border border-white/15 bg-[#1B4B3E] px-3 py-2 text-sm text-[#F7F4EA] placeholder:text-[#9DB8AE] focus:border-[#69C9A5] focus:outline-none"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-[#EFEBDD]">
                  Resume Context (optional)
                </label>
                <select
                  value={analyzeForm.resumeId}
                  onChange={(e) => setAnalyzeForm({ ...analyzeForm, resumeId: e.target.value })}
                  className="w-full rounded-lg border border-white/15 bg-[#1B4B3E] px-3 py-2 text-sm text-[#F7F4EA] focus:border-[#69C9A5] focus:outline-none"
                >
                  <option value="">None</option>
                  {resumes.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.title}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-[#EFEBDD]">
                  Job Context (optional)
                </label>
                <select
                  value={analyzeForm.jobId}
                  onChange={(e) => setAnalyzeForm({ ...analyzeForm, jobId: e.target.value })}
                  className="w-full rounded-lg border border-white/15 bg-[#1B4B3E] px-3 py-2 text-sm text-[#F7F4EA] focus:border-[#69C9A5] focus:outline-none"
                >
                  <option value="">None</option>
                  {jobs.map((j) => (
                    <option key={j.id} value={j.id}>
                      {j.title} - {j.company}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <Button type="submit" loading={analyzing}>
              Run AI Gap Analysis
            </Button>
          </form>
        </Card>

        <Card variant="cream" className="p-5 sm:p-6">
          <h3 className="text-sm font-bold font-heading text-[var(--cp-text)] mb-3 flex items-center gap-2">
            <Plus className="h-4 w-4 text-[#16866A]" />
            Add Skill Gap Manually
          </h3>
          <form onSubmit={handleManualAdd} className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Input
                label="Skill Name"
                required
                placeholder="e.g. Kubernetes"
                value={manualForm.skillName}
                onChange={(e) => setManualForm({ ...manualForm, skillName: e.target.value })}
              />
              <Select
                label="Priority"
                value={manualForm.priority}
                onChange={(e) => setManualForm({ ...manualForm, priority: e.target.value })}
              >
                <option value="HIGH">High</option>
                <option value="MEDIUM">Medium</option>
                <option value="LOW">Low</option>
              </Select>
            </div>
            <Input
              label="Target Role & Recommendation"
              placeholder="e.g. Deploy Spring Boot microservices on K8s"
              value={manualForm.recommendation}
              onChange={(e) => setManualForm({ ...manualForm, recommendation: e.target.value })}
            />
            <Button type="submit" variant="secondary" loading={saving}>
              Add Skill Gap
            </Button>
          </form>
        </Card>
      </div>

      {loading ? (
        <Skeleton className="h-48" />
      ) : gaps.length === 0 ? (
        <EmptyState
          icon={Target}
          title="No skill gaps recorded"
          description="Run an AI Skill Gap Audit above or match a resume to a job to uncover missing skills."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {gaps.map((g) => (
            <Card key={g.id} className="p-4 flex flex-col justify-between gap-3">
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h4 className="text-sm font-bold font-heading text-[var(--cp-text)]">
                      {g.skillName}
                    </h4>
                    <p className="text-xs text-[var(--cp-text-muted)]">
                      Target: {g.targetRole} • {g.currentLevel} → {g.requiredLevel}
                    </p>
                  </div>
                  <Badge color={PRIORITY_COLORS[g.priority] || 'sand'}>{g.priority}</Badge>
                </div>
                {g.recommendation && (
                  <p className="text-xs text-[var(--cp-text-muted)] leading-relaxed">
                    {g.recommendation}
                  </p>
                )}
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-[var(--cp-border)]">
                <Select
                  value={g.status}
                  onChange={(e) => handleStatusChange(g.id, e.target.value)}
                  className="!py-1 !text-xs w-36"
                >
                  <option value="OPEN">Open</option>
                  <option value="IN_PROGRESS">In Progress</option>
                  <option value="RESOLVED">Resolved</option>
                </Select>
                <button
                  onClick={() => handleDelete(g.id)}
                  className="p-1.5 rounded-lg text-[var(--cp-text-subtle)] hover:text-[#C9523D] hover:bg-[#E98B70]/15 cursor-pointer"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
