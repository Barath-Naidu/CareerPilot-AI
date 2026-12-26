import { useEffect, useState } from 'react';
import { ExternalLink, Kanban, Pencil, Plus, Trash2, X } from 'lucide-react';
import {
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
  StatCard,
  Textarea,
} from '../components/ui';

const STATUSES = ['SAVED', 'APPLIED', 'SCREENING', 'INTERVIEW', 'OFFER', 'REJECTED'];

const STATUS_BADGE = {
  SAVED: 'cream',
  APPLIED: 'emerald',
  SCREENING: 'mint',
  INTERVIEW: 'sand',
  OFFER: 'forest',
  REJECTED: 'coral',
};

const STAGE_FILL = {
  SAVED: '#8B928D',
  APPLIED: '#16866A',
  SCREENING: '#69C9A5',
  INTERVIEW: '#D8B875',
  OFFER: '#153D32',
  REJECTED: '#E98B70',
};

export default function ApplicationsPage() {
  const [apps, setApps] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [statusFilter, setStatusFilter] = useState('');

  const [editingId, setEditingId] = useState(null);

  const [form, setForm] = useState({
    company: '',
    roleTitle: '',
    location: '',
    salaryRange: '',
    jobUrl: '',
    status: 'APPLIED',
    appliedDate: new Date().toISOString().slice(0, 10),
    followUpDate: '',
    notes: '',
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const loadData = async (filter = statusFilter) => {
    try {
      const [appsRes, anRes] = await Promise.all([
        api.get('/applications', { params: filter ? { status: filter } : {} }),
        api.get('/applications/analytics'),
      ]);
      setApps(appsRes.data);
      setAnalytics(anRes.data);
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const resetForm = () => {
    setEditingId(null);
    setForm({
      company: '',
      roleTitle: '',
      location: '',
      salaryRange: '',
      jobUrl: '',
      status: 'APPLIED',
      appliedDate: new Date().toISOString().slice(0, 10),
      followUpDate: '',
      notes: '',
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSaving(true);
    try {
      const payload = {
        ...form,
        appliedDate: form.appliedDate || null,
        followUpDate: form.followUpDate || null,
      };
      if (editingId) {
        await api.put(`/applications/${editingId}`, payload);
        setSuccess('Application updated.');
      } else {
        await api.post('/applications', payload);
        setSuccess('Application added to tracker.');
      }
      resetForm();
      await loadData();
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (app) => {
    setEditingId(app.id);
    setForm({
      company: app.company || '',
      roleTitle: app.roleTitle || '',
      location: app.location || '',
      salaryRange: app.salaryRange || '',
      jobUrl: app.jobUrl || '',
      status: app.status || 'APPLIED',
      appliedDate: app.appliedDate || '',
      followUpDate: app.followUpDate || '',
      notes: app.notes || '',
    });
    setError('');
    setSuccess('');
  };

  const handleStatusChange = async (id, nextStatus) => {
    try {
      await api.patch(`/applications/${id}/status`, { status: nextStatus });
      await loadData();
    } catch (err) {
      setError(extractErrorMessage(err));
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/applications/${id}`);
      await loadData();
    } catch (err) {
      setError(extractErrorMessage(err));
    }
  };

  const chartData = Object.entries(analytics?.statusBreakdown || {}).map(([name, value]) => ({
    name,
    value,
    fill: STAGE_FILL[name] || '#16866A',
  }));

  return (
    <div className="space-y-6">
      <PageHeader
        title="Job Application Tracker"
        description="Track every application stage and monitor response, interview, and offer conversion rates."
        actions={
          <div className="w-44">
            <Select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                loadData(e.target.value);
              }}
            >
              <option value="">All Stages</option>
              {STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </Select>
          </div>
        }
      />

      <Alert message={error} onDismiss={() => setError('')} />
      <Alert type="success" message={success} onDismiss={() => setSuccess('')} />

      {analytics && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard title="Total Tracked" value={analytics.totalApplications} accent="forest" />
          <StatCard title="Response Rate" value={`${analytics.responseRate}%`} accent="mint" />
          <StatCard title="Interview Rate" value={`${analytics.interviewRate}%`} accent="sand" />
          <StatCard title="Offer Rate" value={`${analytics.offerRate}%`} accent="emerald" />
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-4 space-y-5">
          <Card variant="cream" className="p-5">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-bold font-heading text-[var(--cp-text)] flex items-center gap-2">
                {editingId ? (
                  <>
                    <Pencil className="h-4 w-4 text-[#16866A]" />
                    Edit Application
                  </>
                ) : (
                  <>
                    <Plus className="h-4 w-4 text-[#16866A]" />
                    Add Application
                  </>
                )}
              </h3>
              {editingId && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="text-xs text-[var(--cp-text-muted)] hover:text-[var(--cp-text)] flex items-center gap-1 cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" /> Cancel
                </button>
              )}
            </div>
            <form onSubmit={handleSubmit} className="space-y-3">
              <Input
                label="Company"
                required
                placeholder="e.g. Linear"
                value={form.company}
                onChange={(e) => setForm({ ...form, company: e.target.value })}
              />
              <Input
                label="Role Title"
                required
                placeholder="e.g. Senior Product Engineer"
                value={form.roleTitle}
                onChange={(e) => setForm({ ...form, roleTitle: e.target.value })}
              />
              <div className="grid grid-cols-2 gap-2.5">
                <Input
                  label="Location"
                  placeholder="Remote"
                  value={form.location}
                  onChange={(e) => setForm({ ...form, location: e.target.value })}
                />
                <Input
                  label="Salary Range"
                  placeholder="$160k - $195k"
                  value={form.salaryRange}
                  onChange={(e) => setForm({ ...form, salaryRange: e.target.value })}
                />
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <Select
                  label="Status"
                  value={form.status}
                  onChange={(e) => setForm({ ...form, status: e.target.value })}
                >
                  {STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </Select>
                <Input
                  label="Applied Date"
                  type="date"
                  value={form.appliedDate}
                  onChange={(e) => setForm({ ...form, appliedDate: e.target.value })}
                />
              </div>
              <Input
                label="Follow-Up Date (optional)"
                type="date"
                value={form.followUpDate}
                onChange={(e) => setForm({ ...form, followUpDate: e.target.value })}
              />
              <Input
                label="Job Posting URL"
                placeholder="https://..."
                value={form.jobUrl}
                onChange={(e) => setForm({ ...form, jobUrl: e.target.value })}
              />
              <Textarea
                label="Notes"
                rows={2}
                placeholder="Recruiter name, referral, interview notes..."
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
              />
              <Button type="submit" loading={saving} className="w-full">
                {editingId ? 'Update Application' : 'Save Application'}
              </Button>
            </form>
          </Card>

          {analytics?.totalApplications > 0 && (
            <Card className="p-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--cp-text-subtle)] mb-3">
                Stage Funnel
              </h3>
              <div className="h-44">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--cp-chart-grid)" />
                    <XAxis dataKey="name" tick={{ fontSize: 10, fill: 'var(--cp-text-muted)' }} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 10, fill: 'var(--cp-text-muted)' }} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'var(--cp-tooltip-bg)',
                        borderColor: 'rgba(255,255,255,0.12)',
                        borderRadius: '10px',
                        color: 'var(--cp-tooltip-text)',
                        fontSize: '12px',
                      }}
                    />
                    <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                      {chartData.map((entry) => (
                        <Cell key={entry.name} fill={entry.fill} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Card>
          )}
        </div>

        <div className="lg:col-span-8">
          {loading ? (
            <Skeleton className="h-64" />
          ) : apps.length === 0 ? (
            <EmptyState
              icon={Kanban}
              title="No job applications tracked"
              description="Log your first application on the left to start tracking interviews and response rates."
            />
          ) : (
            <div className="space-y-3">
              {apps.map((app) => (
                <Card key={app.id} className="p-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h4 className="text-sm font-bold font-heading text-[var(--cp-text)]">
                          {app.roleTitle}
                        </h4>
                        <Badge color={STATUS_BADGE[app.status] || 'cream'}>{app.status}</Badge>
                      </div>
                      <p className="text-xs text-[var(--cp-text-muted)]">
                        {app.company}
                        {app.location ? ` • ${app.location}` : ''}
                        {app.salaryRange ? ` • ${app.salaryRange}` : ''}
                        {app.appliedDate ? ` • Applied ${app.appliedDate}` : ''}
                      </p>
                      {app.notes && (
                        <p className="text-xs text-[var(--cp-text-muted)] pt-1">
                          {app.notes}
                        </p>
                      )}
                      {app.jobUrl && app.jobUrl.startsWith('http') && (
                        <a
                          href={app.jobUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-semibold text-[#16866A] hover:underline"
                        >
                          View Posting <ExternalLink className="h-3 w-3" />
                        </a>
                      )}
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <Select
                        value={app.status}
                        onChange={(e) => handleStatusChange(app.id, e.target.value)}
                        className="!py-1.5 !text-xs w-36"
                      >
                        {STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </Select>
                      <button
                        type="button"
                        onClick={() => handleEdit(app)}
                        title="Edit application"
                        className="p-2 rounded-lg text-[var(--cp-text-subtle)] hover:text-[#16866A] hover:bg-[#16866A]/10 cursor-pointer"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(app.id)}
                        title="Delete application"
                        className="p-2 rounded-lg text-[var(--cp-text-subtle)] hover:text-[#C9523D] hover:bg-[#E98B70]/15 cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
