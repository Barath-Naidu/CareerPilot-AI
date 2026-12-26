import { useEffect, useState } from 'react';
import { CheckCircle2, MessageSquareCode, Play, Send, Sparkles, Trash2 } from 'lucide-react';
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

export default function InterviewsPage() {
  const [sessions, setSessions] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [resumes, setResumes] = useState([]);
  const [selected, setSelected] = useState(null);
  const [answers, setAnswers] = useState({});

  const [form, setForm] = useState({
    targetRole: '',
    interviewType: 'MIXED',
    difficulty: 'MID',
    jobId: '',
    resumeId: '',
    questionCount: '5',
  });

  const [loading, setLoading] = useState(true);
  const [starting, setStarting] = useState(false);
  const [submittingId, setSubmittingId] = useState(null);
  const [completing, setCompleting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const loadData = async (selectId = null) => {
    try {
      const [intRes, jobsRes, resRes] = await Promise.all([
        api.get('/interviews'),
        api.get('/jobs'),
        api.get('/resumes'),
      ]);
      setSessions(intRes.data);
      setJobs(jobsRes.data);
      setResumes(resRes.data);
      const target =
        intRes.data.find((s) => s.id === (selectId || selected?.id)) || intRes.data[0] || null;
      setSelected(target);
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleStart = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setStarting(true);
    try {
      const res = await api.post('/interviews', {
        targetRole: form.targetRole,
        interviewType: form.interviewType,
        difficulty: form.difficulty,
        jobId: form.jobId ? Number(form.jobId) : null,
        resumeId: form.resumeId ? Number(form.resumeId) : null,
        questionCount: Number(form.questionCount) || 5,
      });
      setForm({
        targetRole: '',
        interviewType: 'MIXED',
        difficulty: 'MID',
        jobId: '',
        resumeId: '',
        questionCount: '5',
      });
      setSuccess(`Started mock interview with ${res.data.questions.length} AI questions.`);
      await loadData(res.data.id);
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setStarting(false);
    }
  };

  const handleAnswerSubmit = async (questionId) => {
    const answerText = (answers[questionId] || '').trim();
    if (!answerText) {
      setError('Please enter an answer before submitting');
      return;
    }
    setError('');
    setSubmittingId(questionId);
    try {
      const res = await api.post(
        `/interviews/${selected.id}/questions/${questionId}/answer`,
        { answer: answerText }
      );
      setSelected((prev) => ({
        ...prev,
        questions: prev.questions.map((q) => (q.id === questionId ? res.data : q)),
      }));
      setSuccess('Answer evaluated by Qwen 2.5 7B.');
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setSubmittingId(null);
    }
  };

  const handleComplete = async () => {
    if (!selected) return;
    setError('');
    setCompleting(true);
    try {
      const res = await api.post(`/interviews/${selected.id}/complete`);
      setSelected(res.data);
      setSessions((prev) => prev.map((s) => (s.id === res.data.id ? res.data : s)));
      setSuccess('Interview session completed and scored.');
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setCompleting(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/interviews/${id}`);
      await loadData();
    } catch (err) {
      setError(extractErrorMessage(err));
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="AI Mock Interviews"
        description="Practice role-specific technical and behavioral interviews with real-time Qwen 2.5 7B scoring."
      />

      <Alert message={error} onDismiss={() => setError('')} />
      <Alert type="success" message={success} onDismiss={() => setSuccess('')} />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-4 space-y-5">
          <Card variant="cream" className="p-5">
            <h3 className="text-sm font-bold font-heading text-[var(--cp-text)] mb-3 flex items-center gap-2">
              <Play className="h-4 w-4 text-[#16866A]" />
              New Interview Session
            </h3>
            <form onSubmit={handleStart} className="space-y-3">
              <Input
                label="Target Role"
                required
                placeholder="e.g. Senior Java Backend Engineer"
                value={form.targetRole}
                onChange={(e) => setForm({ ...form, targetRole: e.target.value })}
              />
              <div className="grid grid-cols-2 gap-2.5">
                <Select
                  label="Type"
                  value={form.interviewType}
                  onChange={(e) => setForm({ ...form, interviewType: e.target.value })}
                >
                  <option value="MIXED">Mixed</option>
                  <option value="TECHNICAL">Technical</option>
                  <option value="BEHAVIORAL">Behavioral</option>
                  <option value="SYSTEM_DESIGN">System Design</option>
                </Select>
                <Select
                  label="Difficulty"
                  value={form.difficulty}
                  onChange={(e) => setForm({ ...form, difficulty: e.target.value })}
                >
                  <option value="JUNIOR">Junior</option>
                  <option value="MID">Mid-Level</option>
                  <option value="SENIOR">Senior</option>
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <Select
                  label="Questions"
                  value={form.questionCount}
                  onChange={(e) => setForm({ ...form, questionCount: e.target.value })}
                >
                  <option value="3">3 Questions</option>
                  <option value="5">5 Questions</option>
                  <option value="7">7 Questions</option>
                </Select>
                <Select
                  label="Resume (opt)"
                  value={form.resumeId}
                  onChange={(e) => setForm({ ...form, resumeId: e.target.value })}
                >
                  <option value="">None</option>
                  {resumes.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.title}
                    </option>
                  ))}
                </Select>
              </div>
              <Select
                label="Job Posting (optional)"
                value={form.jobId}
                onChange={(e) => setForm({ ...form, jobId: e.target.value })}
              >
                <option value="">None</option>
                {jobs.map((j) => (
                  <option key={j.id} value={j.id}>
                    {j.title} - {j.company}
                  </option>
                ))}
              </Select>
              <Button type="submit" loading={starting} className="w-full">
                <Sparkles className="h-4 w-4" /> Generate Interview
              </Button>
            </form>
          </Card>

          <Card className="p-4">
            <h3 className="text-sm font-bold font-heading text-[var(--cp-text)] mb-3">
              Sessions ({sessions.length})
            </h3>
            {loading ? (
              <Skeleton className="h-24" />
            ) : sessions.length === 0 ? (
              <p className="text-xs text-[var(--cp-text-muted)] text-center py-4">
                No interviews yet.
              </p>
            ) : (
              <div className="space-y-2">
                {sessions.map((s) => (
                  <div
                    key={s.id}
                    onClick={() => setSelected(s)}
                    className={`rounded-lg border p-3 cursor-pointer transition-all ${
                      selected?.id === s.id
                        ? 'border-[#16866A] bg-[#16866A]/8'
                        : 'border-[var(--cp-border)] hover:border-[var(--cp-border-strong)]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-semibold text-[var(--cp-text)] truncate">
                        {s.targetRole}
                      </p>
                      <Badge color={s.status === 'COMPLETED' ? 'mint' : 'sand'}>
                        {s.overallScore != null ? `${s.overallScore}/100` : s.status}
                      </Badge>
                    </div>
                    <p className="text-xs text-[var(--cp-text-muted)] mt-0.5">
                      {s.interviewType} • {s.difficulty}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>

        <div className="lg:col-span-8">
          {!selected ? (
            <EmptyState
              icon={MessageSquareCode}
              title="Start a mock interview"
              description="Configure your target role and difficulty on the left to practice with AI-generated questions."
            />
          ) : (
            <Card className="p-5 sm:p-6 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-4 border-b border-[var(--cp-border)]">
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="text-lg font-bold font-heading text-[var(--cp-text)]">
                      {selected.targetRole}
                    </h3>
                    <Badge color={selected.status === 'COMPLETED' ? 'mint' : 'emerald'}>
                      {selected.status}
                    </Badge>
                  </div>
                  <p className="text-xs text-[var(--cp-text-muted)] mt-0.5">
                    {selected.interviewType} • {selected.difficulty} • {selected.modelUsed}
                  </p>
                </div>
                <div className="flex gap-2">
                  {selected.status !== 'COMPLETED' && (
                    <Button size="sm" onClick={handleComplete} loading={completing}>
                      <CheckCircle2 className="h-3.5 w-3.5" /> Complete &amp; Summarize
                    </Button>
                  )}
                  <Button
                    size="sm"
                    variant="danger"
                    onClick={() => handleDelete(selected.id)}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>

              {selected.overallScore != null && (
                <div className="flex flex-wrap items-center gap-6 rounded-xl bg-[#153D32] text-[#F7F4EA] p-5">
                  <div className="rounded-xl bg-[#F7F4EA] p-3">
                    <ScoreRing score={selected.overallScore} label="Overall Score" />
                  </div>
                  <div className="flex-1 min-w-[220px]">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-[#69C9A5] mb-1">
                      Committee Verdict
                    </h4>
                    <p className="text-xs text-[#EFEBDD] leading-relaxed">
                      {selected.overallFeedback}
                    </p>
                  </div>
                </div>
              )}

              <div className="space-y-4">
                {(selected.questions || []).map((q) => (
                  <div
                    key={q.id}
                    className="rounded-xl border border-[var(--cp-border)] bg-[var(--cp-surface)] p-4 space-y-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="text-xs font-bold text-[#16866A] dark:text-[#69C9A5]">
                          Question {q.questionOrder} • {q.topic}
                        </span>
                        <p className="text-sm font-semibold text-[var(--cp-text)] mt-1">
                          {q.questionText}
                        </p>
                      </div>
                      {q.score != null && (
                        <Badge color={q.score >= 75 ? 'mint' : q.score >= 50 ? 'sand' : 'coral'}>
                          {q.score}/100
                        </Badge>
                      )}
                    </div>

                    {q.userAnswer ? (
                      <div className="space-y-3">
                        <div className="rounded-lg bg-[var(--cp-surface-muted)] p-3 text-xs text-[var(--cp-text)]">
                          <span className="font-bold block mb-1 text-[var(--cp-text-muted)]">
                            Your Answer:
                          </span>
                          {q.userAnswer}
                        </div>
                        <div className="rounded-lg bg-[#69C9A5]/12 border border-[#16866A]/25 p-3.5 space-y-2">
                          <p className="text-xs text-[var(--cp-text)]">
                            <span className="font-bold text-[#153D32] dark:text-[#69C9A5]">
                              AI Feedback:{' '}
                            </span>
                            {q.aiFeedback}
                          </p>
                          {q.strengths?.length > 0 && (
                            <p className="text-xs text-[#16866A] dark:text-[#69C9A5]">
                              <strong>Strengths:</strong> {q.strengths.join(' • ')}
                            </p>
                          )}
                          {q.improvements?.length > 0 && (
                            <p className="text-xs text-[#B9563B] dark:text-[#E98B70]">
                              <strong>Improve:</strong> {q.improvements.join(' • ')}
                            </p>
                          )}
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        <Textarea
                          rows={3}
                          placeholder="Write your structured answer (use STAR method or technical architecture details)..."
                          value={answers[q.id] || ''}
                          onChange={(e) =>
                            setAnswers((prev) => ({ ...prev, [q.id]: e.target.value }))
                          }
                        />
                        <Button
                          size="sm"
                          onClick={() => handleAnswerSubmit(q.id)}
                          loading={submittingId === q.id}
                        >
                          <Send className="h-3.5 w-3.5" /> Submit &amp; Evaluate Answer
                        </Button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
