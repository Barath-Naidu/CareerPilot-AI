import { useEffect, useState } from 'react';
import { CheckCircle2, Circle, Compass, ExternalLink, Plus, Sparkles, Trash2 } from 'lucide-react';
import api, { extractErrorMessage } from '../api/client';
import {
  Alert,
  Badge,
  Button,
  Card,
  EmptyState,
  Input,
  PageHeader,
  ProgressBar,
  Select,
  Skeleton,
} from '../components/ui';

export default function RoadmapsPage() {
  const [roadmaps, setRoadmaps] = useState([]);
  const [resumes, setResumes] = useState([]);
  const [selected, setSelected] = useState(null);

  const [genForm, setGenForm] = useState({
    targetRole: '',
    focusSkillsText: '',
    resumeId: '',
  });
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskHours, setNewTaskHours] = useState('3');

  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const loadData = async (selectId = null) => {
    try {
      const [rmRes, resRes] = await Promise.all([api.get('/roadmaps'), api.get('/resumes')]);
      setRoadmaps(rmRes.data);
      setResumes(resRes.data);
      const target =
        rmRes.data.find((r) => r.id === (selectId || selected?.id)) || rmRes.data[0] || null;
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

  const handleGenerate = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setGenerating(true);
    try {
      const focusSkills = genForm.focusSkillsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      const res = await api.post('/roadmaps/generate', {
        targetRole: genForm.targetRole,
        focusSkills,
        resumeId: genForm.resumeId ? Number(genForm.resumeId) : null,
      });
      setGenForm({ targetRole: '', focusSkillsText: '', resumeId: '' });
      setSuccess(`Generated "${res.data.title}" with ${res.data.tasks.length} tasks.`);
      await loadData(res.data.id);
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setGenerating(false);
    }
  };

  const handleToggleTask = async (taskId, currentCompleted) => {
    try {
      const res = await api.patch(`/roadmaps/tasks/${taskId}/toggle`, {
        completed: !currentCompleted,
      });
      setSelected(res.data);
      setRoadmaps((prev) => prev.map((r) => (r.id === res.data.id ? res.data : r)));
    } catch (err) {
      setError(extractErrorMessage(err));
    }
  };

  const handleAddTask = async (e) => {
    e.preventDefault();
    if (!selected || !newTaskTitle.trim()) return;
    try {
      await api.post(`/roadmaps/${selected.id}/tasks`, {
        title: newTaskTitle.trim(),
        estimatedHours: Number(newTaskHours) || 2,
      });
      setNewTaskTitle('');
      await loadData(selected.id);
    } catch (err) {
      setError(extractErrorMessage(err));
    }
  };

  const handleDeleteRoadmap = async (id) => {
    try {
      await api.delete(`/roadmaps/${id}`);
      setSuccess('Roadmap deleted.');
      await loadData();
    } catch (err) {
      setError(extractErrorMessage(err));
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Personalized Learning Roadmaps"
        description="Generate structured study plans powered by Qwen 2.5 7B and track milestone completion."
      />

      <Alert message={error} onDismiss={() => setError('')} />
      <Alert type="success" message={success} onDismiss={() => setSuccess('')} />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-4 space-y-5">
          <Card variant="cream" className="p-5">
            <h3 className="text-sm font-bold font-heading text-[var(--cp-text)] mb-3 flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-[#16866A]" />
              Generate AI Roadmap
            </h3>
            <form onSubmit={handleGenerate} className="space-y-3">
              <Input
                label="Target Role"
                required
                placeholder="e.g. Cloud & Distributed Systems Engineer"
                value={genForm.targetRole}
                onChange={(e) => setGenForm({ ...genForm, targetRole: e.target.value })}
              />
              <Input
                label="Focus Skills (comma-separated, optional)"
                placeholder="Docker, Kubernetes, Kafka, Redis"
                value={genForm.focusSkillsText}
                onChange={(e) => setGenForm({ ...genForm, focusSkillsText: e.target.value })}
              />
              <Select
                label="Resume Background (optional)"
                value={genForm.resumeId}
                onChange={(e) => setGenForm({ ...genForm, resumeId: e.target.value })}
              >
                <option value="">Auto / None</option>
                {resumes.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.title}
                  </option>
                ))}
              </Select>
              <Button type="submit" loading={generating} className="w-full">
                Generate Learning Roadmap
              </Button>
            </form>
          </Card>

          <Card className="p-4">
            <h3 className="text-sm font-bold font-heading text-[var(--cp-text)] mb-3">
              Your Roadmaps ({roadmaps.length})
            </h3>
            {loading ? (
              <Skeleton className="h-24" />
            ) : roadmaps.length === 0 ? (
              <p className="text-xs text-[var(--cp-text-muted)] text-center py-4">
                No roadmaps created yet.
              </p>
            ) : (
              <div className="space-y-2">
                {roadmaps.map((rm) => (
                  <div
                    key={rm.id}
                    onClick={() => setSelected(rm)}
                    className={`rounded-lg border p-3 cursor-pointer transition-all ${
                      selected?.id === rm.id
                        ? 'border-[#16866A] bg-[#16866A]/8'
                        : 'border-[var(--cp-border)] hover:border-[var(--cp-border-strong)]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-semibold text-[var(--cp-text)] truncate">
                        {rm.title}
                      </p>
                      <Badge color={rm.progressPercentage === 100 ? 'mint' : 'emerald'}>
                        {rm.progressPercentage}%
                      </Badge>
                    </div>
                    <p className="text-xs text-[var(--cp-text-muted)] mt-1">
                      {rm.targetRole} • ~{rm.estimatedWeeks}w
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
              icon={Compass}
              title="No learning roadmap selected"
              description="Generate a personalized AI roadmap on the left to start tracking learning milestones."
            />
          ) : (
            <Card className="p-5 sm:p-6 space-y-5">
              <div className="flex items-start justify-between gap-3 pb-4 border-b border-[var(--cp-border)]">
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="text-lg font-bold font-heading text-[var(--cp-text)]">
                      {selected.title}
                    </h3>
                    {selected.modelUsed && <Badge color="sand">{selected.modelUsed}</Badge>}
                  </div>
                  <p className="text-xs text-[var(--cp-text-muted)] mt-1">
                    {selected.description}
                  </p>
                </div>
                <Button
                  size="sm"
                  variant="danger"
                  onClick={() => handleDeleteRoadmap(selected.id)}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>

              <ProgressBar
                value={selected.progressPercentage}
                label="Overall Completion"
                accent="mint"
              />

              <div className="space-y-2.5">
                {(selected.tasks || []).map((task) => (
                  <div
                    key={task.id}
                    className={`rounded-xl border p-3.5 transition-colors ${
                      task.completed
                        ? 'border-[#16866A]/25 bg-[#69C9A5]/10'
                        : 'border-[var(--cp-border)] bg-[var(--cp-surface)]'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <button
                        onClick={() => handleToggleTask(task.id, task.completed)}
                        className="mt-0.5 hover:scale-105 transition-transform cursor-pointer"
                      >
                        {task.completed ? (
                          <CheckCircle2 className="h-5 w-5 text-[#16866A]" />
                        ) : (
                          <Circle className="h-5 w-5 text-[var(--cp-text-subtle)]" />
                        )}
                      </button>
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span
                            className={`text-sm font-semibold ${
                              task.completed
                                ? 'line-through text-[var(--cp-text-subtle)]'
                                : 'text-[var(--cp-text)]'
                            }`}
                          >
                            {task.phaseOrder}. {task.title}
                          </span>
                          <div className="flex items-center gap-2">
                            {task.resourceType && <Badge color="cream">{task.resourceType}</Badge>}
                            {task.estimatedHours && (
                              <span className="text-[11px] text-[var(--cp-text-muted)] tabular-nums">
                                ~{task.estimatedHours}h
                              </span>
                            )}
                          </div>
                        </div>
                        {task.description && (
                          <p className="mt-1 text-xs text-[var(--cp-text-muted)]">
                            {task.description}
                          </p>
                        )}
                        {task.resourceUrl && task.resourceUrl.startsWith('http') && (
                          <a
                            href={task.resourceUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 mt-1.5 text-xs font-semibold text-[#16866A] hover:underline"
                          >
                            Open Resource <ExternalLink className="h-3 w-3" />
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <form
                onSubmit={handleAddTask}
                className="flex flex-col sm:flex-row gap-2 pt-3 border-t border-[var(--cp-border)]"
              >
                <div className="flex-1">
                  <Input
                    placeholder="Add custom learning milestone..."
                    value={newTaskTitle}
                    onChange={(e) => setNewTaskTitle(e.target.value)}
                  />
                </div>
                <div className="w-24">
                  <Input
                    type="number"
                    min="1"
                    placeholder="Hours"
                    value={newTaskHours}
                    onChange={(e) => setNewTaskHours(e.target.value)}
                  />
                </div>
                <Button type="submit" variant="secondary">
                  <Plus className="h-4 w-4" /> Add Task
                </Button>
              </form>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
