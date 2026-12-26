import { useEffect, useState } from 'react';
import { Briefcase, Plus, Sparkles, Trash2 } from 'lucide-react';
import api, { extractErrorMessage } from '../api/client';
import {
  Alert,
  Badge,
  Button,
  Card,
  EmptyState,
  Input,
  PageHeader,
  ScoreRing,
  Select,
  Skeleton,
  Textarea,
} from '../components/ui';

export default function JobsPage() {
  const [jobs, setJobs] = useState([]);
  const [resumes, setResumes] = useState([]);
  const [selectedJob, setSelectedJob] = useState(null);
  const [matches, setMatches] = useState([]);
  const [selectedResumeId, setSelectedResumeId] = useState('');
  const [syncSkillGaps, setSyncSkillGaps] = useState(true);

  const [form, setForm] = useState({
    title: '',
    company: '',
    location: '',
    employmentType: 'Full-time',
    description: '',
    analyzeWithAi: true,
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [matching, setMatching] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const loadData = async (selectId = null) => {
    try {
      const [jobsRes, resumesRes] = await Promise.all([api.get('/jobs'), api.get('/resumes')]);
      setJobs(jobsRes.data);
      setResumes(resumesRes.data);
      if (resumesRes.data.length > 0 && !selectedResumeId) {
        const primary = resumesRes.data.find((r) => r.primary) || resumesRes.data[0];
        setSelectedResumeId(String(primary.id));
      }
      const target =
        jobsRes.data.find((j) => j.id === (selectId || selectedJob?.id)) || jobsRes.data[0] || null;
      setSelectedJob(target);
      if (target) {
        const mRes = await api.get(`/jobs/${target.id}/matches`);
        setMatches(mRes.data);
      } else {
        setMatches([]);
      }
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSelectJob = async (job) => {
    setSelectedJob(job);
    setError('');
    try {
      const res = await api.get(`/jobs/${job.id}/matches`);
      setMatches(res.data);
    } catch (err) {
      setError(extractErrorMessage(err));
    }
  };

  const handleCreateJob = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSaving(true);
    try {
      const res = await api.post('/jobs', form);
      setForm({
        title: '',
        company: '',
        location: '',
        employmentType: 'Full-time',
        description: '',
        analyzeWithAi: true,
      });
      setSuccess(`Saved "${res.data.title}" at ${res.data.company}.`);
      await loadData(res.data.id);
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to save job'));
    } finally {
      setSaving(false);
    }
  };

  const handleAnalyzeJob = async () => {
    if (!selectedJob) return;
    setError('');
    setAnalyzing(true);
    try {
      const res = await api.post(`/jobs/${selectedJob.id}/analyze`);
      setSelectedJob(res.data);
      setSuccess('Job requirements and skills extracted.');
      await loadData(selectedJob.id);
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setAnalyzing(false);
    }
  };

  const handleMatchResume = async () => {
    if (!selectedJob || !selectedResumeId) {
      setError('Please upload and select a resume first');
      return;
    }
    setError('');
    setSuccess('');
    setMatching(true);
    try {
      const res = await api.post(`/jobs/${selectedJob.id}/match`, {
        resumeId: Number(selectedResumeId),
        syncSkillGaps,
      });
      setMatches((prev) => [res.data, ...prev]);
      setSuccess(
        `Match scored ${res.data.matchScore}%${syncSkillGaps ? ' and synced missing skills to Skill Gaps' : ''}.`
      );
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setMatching(false);
    }
  };

  const handleDeleteJob = async (id) => {
    try {
      await api.delete(`/jobs/${id}`);
      setSuccess('Job deleted.');
      await loadData();
    } catch (err) {
      setError(extractErrorMessage(err));
    }
  };

  const latestMatch = matches[0];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Job Descriptions & Resume Matching"
        description="Parse target job postings with AI and benchmark how strongly your resume aligns."
      />

      <Alert message={error} onDismiss={() => setError('')} />
      <Alert type="success" message={success} onDismiss={() => setSuccess('')} />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-4 space-y-5">
          <Card variant="cream" className="p-5">
            <h3 className="text-sm font-bold font-heading text-[var(--cp-text)] mb-3 flex items-center gap-2">
              <Plus className="h-4 w-4 text-[#16866A]" />
              Add Job Description
            </h3>
            <form onSubmit={handleCreateJob} className="space-y-3">
              <Input
                label="Job Title"
                required
                placeholder="e.g. Backend Engineer (Java / Spring)"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
              />
              <Input
                label="Company"
                required
                placeholder="e.g. Stripe"
                value={form.company}
                onChange={(e) => setForm({ ...form, company: e.target.value })}
              />
              <div className="grid grid-cols-2 gap-2.5">
                <Input
                  label="Location"
                  placeholder="Remote / Bengaluru"
                  value={form.location}
                  onChange={(e) => setForm({ ...form, location: e.target.value })}
                />
                <Select
                  label="Type"
                  value={form.employmentType}
                  onChange={(e) => setForm({ ...form, employmentType: e.target.value })}
                >
                  <option value="Full-time">Full-time</option>
                  <option value="Contract">Contract</option>
                  <option value="Internship">Internship</option>
                </Select>
              </div>
              <Textarea
                label="Job Description"
                required
                rows={5}
                placeholder="Paste the complete job requirements and responsibilities..."
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
              />
              <label className="flex items-center gap-2 text-xs text-[var(--cp-text-muted)] cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.analyzeWithAi}
                  onChange={(e) => setForm({ ...form, analyzeWithAi: e.target.checked })}
                  className="rounded accent-[#16866A]"
                />
                Extract skills &amp; summary with Qwen 2.5 7B
              </label>
              <Button type="submit" loading={saving} className="w-full">
                Save Job
              </Button>
            </form>
          </Card>

          <Card className="p-4">
            <h3 className="text-sm font-bold font-heading text-[var(--cp-text)] mb-3">
              Saved Jobs ({jobs.length})
            </h3>
            {loading ? (
              <Skeleton className="h-24" />
            ) : jobs.length === 0 ? (
              <p className="text-xs text-[var(--cp-text-muted)] text-center py-4">
                No jobs saved yet.
              </p>
            ) : (
              <div className="space-y-2">
                {jobs.map((j) => (
                  <div
                    key={j.id}
                    onClick={() => handleSelectJob(j)}
                    className={`rounded-lg border p-3 cursor-pointer transition-all ${
                      selectedJob?.id === j.id
                        ? 'border-[#16866A] bg-[#16866A]/8'
                        : 'border-[var(--cp-border)] hover:border-[var(--cp-border-strong)]'
                    }`}
                  >
                    <p className="text-sm font-semibold text-[var(--cp-text)] truncate">
                      {j.title}
                    </p>
                    <p className="text-xs text-[var(--cp-text-muted)] truncate">
                      {j.company} {j.location ? `• ${j.location}` : ''}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>

        <div className="lg:col-span-8">
          {!selectedJob ? (
            <EmptyState
              icon={Briefcase}
              title="Add a job description"
              description="Save any job posting to extract skills and match it against your uploaded resumes."
            />
          ) : (
            <Card className="p-5 sm:p-6 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 pb-4 border-b border-[var(--cp-border)]">
                <div>
                  <h3 className="text-lg font-bold font-heading text-[var(--cp-text)]">
                    {selectedJob.title}
                  </h3>
                  <p className="text-xs text-[var(--cp-text-muted)] mt-0.5">
                    {selectedJob.company}
                    {selectedJob.location ? ` • ${selectedJob.location}` : ''}
                    {selectedJob.experienceLevel ? ` • ${selectedJob.experienceLevel}` : ''}
                  </p>
                </div>
                <div className="flex gap-2">
                  <Button size="sm" variant="secondary" onClick={handleAnalyzeJob} loading={analyzing}>
                    <Sparkles className="h-3.5 w-3.5" /> Re-Analyze JD
                  </Button>
                  <Button size="sm" variant="danger" onClick={() => handleDeleteJob(selectedJob.id)}>
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>

              {selectedJob.aiSummary && (
                <div className="rounded-xl bg-[var(--cp-surface-muted)] border border-[var(--cp-border)] p-4">
                  <p className="text-xs font-bold text-[var(--cp-text)] mb-1">
                    AI Role Summary
                  </p>
                  <p className="text-xs text-[var(--cp-text-muted)] leading-relaxed">
                    {selectedJob.aiSummary}
                  </p>
                </div>
              )}

              {selectedJob.extractedSkills?.length > 0 && (
                <div>
                  <h4 className="text-xs font-bold text-[var(--cp-text)] mb-2">
                    Extracted Skills
                  </h4>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedJob.extractedSkills.map((sk, i) => (
                      <Badge key={i} color="emerald">
                        {sk}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              <div className="rounded-xl border border-[#16866A]/30 bg-[#69C9A5]/10 p-4 space-y-3">
                <h4 className="text-sm font-bold font-heading text-[var(--cp-text)]">
                  Match Resume to This Job
                </h4>
                <div className="flex flex-col sm:flex-row gap-3">
                  <div className="flex-1">
                    <Select
                      value={selectedResumeId}
                      onChange={(e) => setSelectedResumeId(e.target.value)}
                    >
                      {resumes.length === 0 && <option value="">No resumes uploaded</option>}
                      {resumes.map((r) => (
                        <option key={r.id} value={r.id}>
                          {r.title} ({r.originalFileName})
                        </option>
                      ))}
                    </Select>
                  </div>
                  <Button
                    onClick={handleMatchResume}
                    loading={matching}
                    disabled={resumes.length === 0}
                  >
                    <Sparkles className="h-4 w-4" /> Run AI Match
                  </Button>
                </div>
                <label className="flex items-center gap-2 text-xs text-[var(--cp-text-muted)] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={syncSkillGaps}
                    onChange={(e) => setSyncSkillGaps(e.target.checked)}
                    className="rounded accent-[#16866A]"
                  />
                  Automatically add missing skills to Skill Gaps tracker
                </label>
              </div>

              {latestMatch && (
                <div className="space-y-4 pt-2">
                  <div className="flex flex-wrap items-center gap-6 rounded-xl bg-[var(--cp-surface-muted)] p-4 border border-[var(--cp-border)]">
                    <ScoreRing score={latestMatch.matchScore} label="Match Score" />
                    <div className="flex-1 min-w-[220px]">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-xs font-bold text-[var(--cp-text)]">
                          Matched against {latestMatch.resumeTitle}
                        </span>
                        <Badge color="sand">{latestMatch.modelUsed}</Badge>
                      </div>
                      <p className="text-xs text-[var(--cp-text-muted)] leading-relaxed">
                        {latestMatch.aiFeedback}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <h5 className="text-xs font-bold text-[#16866A] dark:text-[#69C9A5] mb-2">
                        Matched Skills
                      </h5>
                      <div className="flex flex-wrap gap-1.5">
                        {(latestMatch.matchedSkills || []).map((s, i) => (
                          <Badge key={i} color="mint">
                            {s}
                          </Badge>
                        ))}
                      </div>
                    </div>
                    <div>
                      <h5 className="text-xs font-bold text-[#B9563B] dark:text-[#E98B70] mb-2">
                        Missing Skills
                      </h5>
                      <div className="flex flex-wrap gap-1.5">
                        {(latestMatch.missingSkills || []).map((s, i) => (
                          <Badge key={i} color="coral">
                            {s}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  </div>

                  {latestMatch.recommendations?.length > 0 && (
                    <div>
                      <h5 className="text-xs font-bold text-[var(--cp-text)] mb-1.5">
                        Tailoring Recommendations
                      </h5>
                      <ul className="space-y-1 text-xs text-[var(--cp-text-muted)] list-disc list-inside">
                        {latestMatch.recommendations.map((rec, i) => (
                          <li key={i}>{rec}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
