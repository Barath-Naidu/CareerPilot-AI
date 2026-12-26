import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Download,
  FileText,
  Sparkles,
  Star,
  Trash2,
  Upload,
  Wand2,
} from 'lucide-react';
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
  Skeleton,
} from '../components/ui';

export default function ResumesPage() {
  const [resumes, setResumes] = useState([]);
  const [selected, setSelected] = useState(null);
  const [analyses, setAnalyses] = useState([]);
  const [improvement, setImprovement] = useState(null);
  const [activeTab, setActiveTab] = useState('analysis');

  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [improving, setImproving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [file, setFile] = useState(null);
  const [title, setTitle] = useState('');
  const [makePrimary, setMakePrimary] = useState(true);
  const [targetRole, setTargetRole] = useState('');
  const [focusArea, setFocusArea] = useState('Quantified impact & ATS keywords');

  const loadResumes = async (selectId = null) => {
    try {
      const res = await api.get('/resumes');
      setResumes(res.data);
      const target =
        res.data.find((r) => r.id === (selectId || selected?.id)) || res.data[0] || null;
      setSelected(target);
      if (target) {
        const aRes = await api.get(`/resumes/${target.id}/analyses`);
        setAnalyses(aRes.data);
      } else {
        setAnalyses([]);
      }
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to load resumes'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadResumes();
  }, []);

  const handleSelectResume = async (resume) => {
    setSelected(resume);
    setImprovement(null);
    setError('');
    try {
      const res = await api.get(`/resumes/${resume.id}/analyses`);
      setAnalyses(res.data);
    } catch (err) {
      setError(extractErrorMessage(err));
    }
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) {
      setError('Please choose a PDF file to upload');
      return;
    }
    setError('');
    setSuccess('');
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      if (title.trim()) formData.append('title', title.trim());
      formData.append('makePrimary', String(makePrimary));

      const res = await api.post('/resumes', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setFile(null);
      setTitle('');
      setSuccess(`Uploaded "${res.data.title}" and extracted text successfully.`);
      await loadResumes(res.data.id);
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to upload PDF resume'));
    } finally {
      setUploading(false);
    }
  };

  const handleAnalyze = async () => {
    if (!selected) return;
    setError('');
    setSuccess('');
    setAnalyzing(true);
    try {
      const res = await api.post(`/resumes/${selected.id}/analyze`, {
        targetRole: targetRole.trim() || null,
      });
      setAnalyses((prev) => [res.data, ...prev]);
      setActiveTab('analysis');
      setSuccess('AI ATS analysis completed using Qwen 2.5 7B.');
      await loadResumes(selected.id);
    } catch (err) {
      setError(extractErrorMessage(err, 'AI analysis failed'));
    } finally {
      setAnalyzing(false);
    }
  };

  const handleImprove = async () => {
    if (!selected) return;
    setError('');
    setImproving(true);
    try {
      const res = await api.post(`/resumes/${selected.id}/improve`, {
        targetRole: targetRole.trim() || null,
        focusArea: focusArea.trim() || null,
      });
      setImprovement(res.data);
      setActiveTab('improve');
    } catch (err) {
      setError(extractErrorMessage(err, 'AI improvement request failed'));
    } finally {
      setImproving(false);
    }
  };

  const handleSetPrimary = async (id) => {
    try {
      await api.patch(`/resumes/${id}/primary`);
      setSuccess('Primary resume updated.');
      await loadResumes(id);
    } catch (err) {
      setError(extractErrorMessage(err));
    }
  };

  const handleDownload = async (resume) => {
    try {
      const res = await api.get(`/resumes/${resume.id}/download`, {
        responseType: 'blob',
      });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', resume.originalFileName || 'resume.pdf');
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to download PDF'));
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/resumes/${id}`);
      setSuccess('Resume deleted.');
      setImprovement(null);
      await loadResumes();
    } catch (err) {
      setError(extractErrorMessage(err));
    }
  };

  const latestAnalysis = analyses[0] || selected?.latestAnalysis;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Resumes & AI ATS Studio"
        description="Upload PDF resumes, extract structured text via Apache PDFBox, and run local Qwen 2.5 7B ATS audits."
      />

      <Alert message={error} onDismiss={() => setError('')} />
      <Alert type="success" message={success} onDismiss={() => setSuccess('')} />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-4 space-y-5">
          <Card variant="cream" className="p-5">
            <h3 className="text-sm font-bold font-heading text-[var(--cp-text)] mb-3 flex items-center gap-2">
              <Upload className="h-4 w-4 text-[#16866A]" />
              Upload PDF Resume
            </h3>
            <form onSubmit={handleUpload} className="space-y-3">
              <Input
                label="Resume Title (optional)"
                placeholder="e.g. Senior Java Backend 2026"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
              <div>
                <label className="block text-xs font-medium text-[var(--cp-text)] mb-1.5">
                  PDF File (max 10 MB)
                </label>
                <input
                  type="file"
                  accept="application/pdf,.pdf"
                  onChange={(e) => setFile(e.target.files?.[0] || null)}
                  className="block w-full text-xs text-[var(--cp-text-muted)] file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-[#16866A]/15 file:text-[#153D32] dark:file:text-[#69C9A5] hover:file:bg-[#16866A]/25 cursor-pointer"
                />
              </div>
              <label className="flex items-center gap-2 text-xs text-[var(--cp-text-muted)] cursor-pointer">
                <input
                  type="checkbox"
                  checked={makePrimary}
                  onChange={(e) => setMakePrimary(e.target.checked)}
                  className="rounded accent-[#16866A]"
                />
                Set as primary resume
              </label>
              <Button type="submit" loading={uploading} className="w-full">
                Upload &amp; Extract Text
              </Button>
            </form>
          </Card>

          <Card className="p-4">
            <h3 className="text-sm font-bold font-heading text-[var(--cp-text)] mb-3">
              Your Resumes ({resumes.length})
            </h3>
            {loading ? (
              <div className="space-y-2">
                <Skeleton className="h-16" />
                <Skeleton className="h-16" />
              </div>
            ) : resumes.length === 0 ? (
              <p className="text-xs text-[var(--cp-text-muted)] py-4 text-center">
                No resumes uploaded yet.
              </p>
            ) : (
              <div className="space-y-2">
                {resumes.map((r) => (
                  <div
                    key={r.id}
                    onClick={() => handleSelectResume(r)}
                    className={`rounded-lg border p-3 cursor-pointer transition-all ${
                      selected?.id === r.id
                        ? 'border-[#16866A] bg-[#16866A]/8'
                        : 'border-[var(--cp-border)] hover:border-[var(--cp-border-strong)]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="text-sm font-semibold text-[var(--cp-text)] truncate">
                            {r.title}
                          </span>
                          {r.primary && <Badge color="forest">Primary</Badge>}
                        </div>
                        <p className="text-xs text-[var(--cp-text-muted)] truncate mt-0.5">
                          {r.originalFileName} • {Math.round((r.fileSize || 0) / 1024)} KB
                        </p>
                      </div>
                      {r.latestAnalysis && (
                        <Badge color={r.latestAnalysis.atsScore >= 75 ? 'mint' : 'sand'}>
                          ATS {r.latestAnalysis.atsScore}
                        </Badge>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>

        <div className="lg:col-span-8">
          {!selected ? (
            <EmptyState
              icon={FileText}
              title="Select or upload a resume"
              description="Upload your PDF resume on the left to inspect extracted text and run AI-powered ATS scoring."
            />
          ) : (
            <Card className="p-5 sm:p-6 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-4 border-b border-[var(--cp-border)]">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-lg font-bold font-heading text-[var(--cp-text)]">
                      {selected.title}
                    </h3>
                    {selected.primary && <Badge color="forest">Primary</Badge>}
                  </div>
                  <p className="text-xs text-[var(--cp-text-muted)] mt-0.5">
                    {selected.originalFileName}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  {!selected.primary && (
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => handleSetPrimary(selected.id)}
                    >
                      <Star className="h-3.5 w-3.5" /> Make Primary
                    </Button>
                  )}
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => handleDownload(selected)}
                  >
                    <Download className="h-3.5 w-3.5" /> PDF
                  </Button>
                  <Button
                    size="sm"
                    variant="danger"
                    onClick={() => handleDelete(selected.id)}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Input
                  label="Target Role (for tailored ATS & rewrite)"
                  placeholder="e.g. Senior Full-Stack Engineer"
                  value={targetRole}
                  onChange={(e) => setTargetRole(e.target.value)}
                />
                <Input
                  label="Improvement Focus"
                  placeholder="e.g. Leadership & measurable impact"
                  value={focusArea}
                  onChange={(e) => setFocusArea(e.target.value)}
                />
              </div>

              <div className="flex flex-wrap gap-2.5">
                <Button onClick={handleAnalyze} loading={analyzing}>
                  <Sparkles className="h-4 w-4" /> Analyze ATS Score
                </Button>
                <Button variant="secondary" onClick={handleImprove} loading={improving}>
                  <Wand2 className="h-4 w-4" /> AI Rewrite &amp; Bullet Polish
                </Button>
              </div>

              <div className="flex gap-2 border-b border-[var(--cp-border)]">
                {[
                  { id: 'analysis', label: 'ATS Analysis' },
                  { id: 'improve', label: 'AI Improvements' },
                  { id: 'text', label: 'Extracted Text' },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`px-3 py-2 text-xs font-semibold border-b-2 transition-colors cursor-pointer ${
                      activeTab === tab.id
                        ? 'border-[#16866A] text-[#16866A] dark:text-[#69C9A5]'
                        : 'border-transparent text-[var(--cp-text-muted)] hover:text-[var(--cp-text)]'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {activeTab === 'analysis' && (
                <div>
                  {!latestAnalysis ? (
                    <p className="text-sm text-[var(--cp-text-muted)] py-6 text-center">
                      Click &ldquo;Analyze ATS Score&rdquo; to evaluate this resume with local Qwen 2.5 7B.
                    </p>
                  ) : (
                    <div className="space-y-5">
                      <div className="flex flex-wrap items-center gap-8 rounded-xl bg-[var(--cp-surface-muted)] p-5 border border-[var(--cp-border)]">
                        <ScoreRing score={latestAnalysis.atsScore} label="ATS Compatibility" />
                        <ScoreRing score={latestAnalysis.overallScore} label="Overall Quality" />
                        <div className="flex-1 min-w-[220px]">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-xs font-bold text-[var(--cp-text)]">
                              Executive Assessment
                            </span>
                            <Badge color="sand">{latestAnalysis.modelUsed}</Badge>
                          </div>
                          <p className="text-xs leading-relaxed text-[var(--cp-text-muted)]">
                            {latestAnalysis.summary}
                          </p>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="rounded-xl border border-[#16866A]/25 bg-[#69C9A5]/10 p-4">
                          <h4 className="text-xs font-bold uppercase tracking-wider text-[#153D32] dark:text-[#69C9A5] mb-2">
                            Strengths
                          </h4>
                          <ul className="space-y-1.5 text-xs text-[var(--cp-text)]">
                            {(latestAnalysis.strengths || []).map((s, i) => (
                              <li key={i} className="flex items-start gap-2">
                                <CheckCircle2 className="h-3.5 w-3.5 text-[#16866A] shrink-0 mt-0.5" />
                                <span>{s}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        <div className="rounded-xl border border-[#E98B70]/35 bg-[#E98B70]/12 p-4">
                          <h4 className="text-xs font-bold uppercase tracking-wider text-[#9E4229] dark:text-[#E98B70] mb-2">
                            Areas to Improve
                          </h4>
                          <ul className="space-y-1.5 text-xs text-[var(--cp-text)] list-disc list-inside">
                            {(latestAnalysis.weaknesses || []).map((w, i) => (
                              <li key={i}>{w}</li>
                            ))}
                          </ul>
                        </div>
                      </div>

                      <div>
                        <h4 className="text-xs font-bold text-[var(--cp-text)] mb-2">
                          Actionable Suggestions
                        </h4>
                        <ul className="space-y-1.5 text-xs text-[var(--cp-text-muted)] list-disc list-inside">
                          {(latestAnalysis.suggestions || []).map((s, i) => (
                            <li key={i}>{s}</li>
                          ))}
                        </ul>
                      </div>

                      {latestAnalysis.improvedSummary && (
                        <div className="rounded-xl bg-[#153D32] text-[#F7F4EA] p-4">
                          <h4 className="text-xs font-bold text-[#69C9A5] mb-1">
                            AI-Suggested Professional Summary
                          </h4>
                          <p className="text-xs leading-relaxed text-[#EFEBDD]">
                            {latestAnalysis.improvedSummary}
                          </p>
                        </div>
                      )}

                      <div>
                        <h4 className="text-xs font-bold text-[var(--cp-text)] mb-2">
                          Keywords Detected
                        </h4>
                        <div className="flex flex-wrap gap-1.5">
                          {(latestAnalysis.keywordsDetected || []).map((kw, i) => (
                            <Badge key={i} color="emerald">
                              {kw}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'improve' && (
                <div>
                  {!improvement ? (
                    <p className="text-sm text-[var(--cp-text-muted)] py-6 text-center">
                      Click &ldquo;AI Rewrite &amp; Bullet Polish&rdquo; to generate tailored bullet rewrites.
                    </p>
                  ) : (
                    <div className="space-y-4">
                      {improvement.rewrittenSummary && (
                        <div className="rounded-xl bg-[#153D32] text-[#F7F4EA] p-4">
                          <h4 className="text-xs font-bold text-[#69C9A5] mb-1">
                            Rewritten Summary
                          </h4>
                          <p className="text-xs leading-relaxed text-[#EFEBDD]">
                            {improvement.rewrittenSummary}
                          </p>
                        </div>
                      )}

                      <div className="space-y-2.5">
                        <h4 className="text-xs font-bold text-[var(--cp-text)]">
                          Bullet Point Upgrades
                        </h4>
                        {(improvement.bulletImprovements || []).map((b, i) => (
                          <div
                            key={i}
                            className="rounded-xl border border-[var(--cp-border)] bg-[var(--cp-surface-muted)]/60 p-3.5 space-y-1.5"
                          >
                            <p className="text-xs text-[var(--cp-text-subtle)] line-through">
                              {b.original}
                            </p>
                            <p className="text-xs font-semibold text-[#16866A] dark:text-[#69C9A5]">
                              {b.improved}
                            </p>
                          </div>
                        ))}
                      </div>

                      {improvement.atsKeywordsToAdd?.length > 0 && (
                        <div>
                          <h4 className="text-xs font-bold text-[var(--cp-text)] mb-2">
                            ATS Keywords to Incorporate
                          </h4>
                          <div className="flex flex-wrap gap-1.5">
                            {improvement.atsKeywordsToAdd.map((k, i) => (
                              <Badge key={i} color="sand">
                                {k}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'text' && (
                <pre className="max-h-96 overflow-y-auto whitespace-pre-wrap rounded-xl bg-[var(--cp-surface-muted)] border border-[var(--cp-border)] p-4 text-xs text-[var(--cp-text)] font-mono">
                  {selected.extractedText}
                </pre>
              )}
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
