import { useEffect, useState } from 'react';
import { Briefcase, GraduationCap, Plus, Save, Trash2, Wrench } from 'lucide-react';
import api, { extractErrorMessage } from '../api/client';
import { useAuth } from '../context/AuthContext';
import {
  Alert,
  Button,
  Card,
  Input,
  PageHeader,
  Select,
  Skeleton,
  Textarea,
} from '../components/ui';

export default function ProfilePage() {
  const { refreshUser } = useAuth();
  const [profile, setProfile] = useState(null);
  const [skillForm, setSkillForm] = useState({
    name: '',
    category: 'Backend',
    proficiencyLevel: 'INTERMEDIATE',
    yearsExperience: '2',
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [addingSkill, setAddingSkill] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const loadProfile = async () => {
    try {
      const res = await api.get('/profile');
      setProfile(res.data);
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProfile();
  }, []);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSaving(true);
    try {
      const res = await api.put('/profile', {
        fullName: profile.fullName,
        headline: profile.headline,
        summary: profile.summary,
        location: profile.location,
        phone: profile.phone,
        linkedinUrl: profile.linkedinUrl,
        githubUrl: profile.githubUrl,
        portfolioUrl: profile.portfolioUrl,
        yearsOfExperience: profile.yearsOfExperience ? Number(profile.yearsOfExperience) : null,
        targetRole: profile.targetRole,
        targetSalary: profile.targetSalary,
        education: profile.education || [],
        experience: profile.experience || [],
      });
      setProfile(res.data);
      await refreshUser();
      setSuccess('Profile updated and saved.');
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleAddSkill = async (e) => {
    e.preventDefault();
    if (!skillForm.name.trim()) return;
    setError('');
    setAddingSkill(true);
    try {
      const res = await api.post('/profile/skills', {
        name: skillForm.name.trim(),
        category: skillForm.category,
        proficiencyLevel: skillForm.proficiencyLevel,
        yearsExperience: skillForm.yearsExperience ? Number(skillForm.yearsExperience) : null,
      });
      setProfile((prev) => ({
        ...prev,
        skills: [res.data, ...(prev.skills || [])],
      }));
      setSkillForm({ ...skillForm, name: '' });
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setAddingSkill(false);
    }
  };

  const handleRemoveSkill = async (userSkillId) => {
    try {
      await api.delete(`/profile/skills/${userSkillId}`);
      setProfile((prev) => ({
        ...prev,
        skills: (prev.skills || []).filter((s) => s.id !== userSkillId),
      }));
    } catch (err) {
      setError(extractErrorMessage(err));
    }
  };

  const addEducation = () => {
    setProfile((prev) => ({
      ...prev,
      education: [
        ...(prev.education || []),
        { id: '', institution: '', degree: '', fieldOfStudy: '', startYear: '', endYear: '', grade: '' },
      ],
    }));
  };

  const updateEducation = (idx, field, val) => {
    setProfile((prev) => {
      const next = [...(prev.education || [])];
      next[idx] = { ...next[idx], [field]: val };
      return { ...prev, education: next };
    });
  };

  const removeEducation = (idx) => {
    setProfile((prev) => ({
      ...prev,
      education: (prev.education || []).filter((_, i) => i !== idx),
    }));
  };

  const addExperience = () => {
    setProfile((prev) => ({
      ...prev,
      experience: [
        ...(prev.experience || []),
        { id: '', company: '', title: '', location: '', startDate: '', endDate: '', current: false, description: '' },
      ],
    }));
  };

  const updateExperience = (idx, field, val) => {
    setProfile((prev) => {
      const next = [...(prev.experience || [])];
      next[idx] = { ...next[idx], [field]: val };
      return { ...prev, experience: next };
    });
  };

  const removeExperience = (idx) => {
    setProfile((prev) => ({
      ...prev,
      experience: (prev.experience || []).filter((_, i) => i !== idx),
    }));
  };

  if (loading) {
    return <Skeleton className="h-96" />;
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Profile, Experience & Skills"
        description="Maintain your career profile used by CareerPilot AI for gap analysis and interview tailoring."
      />

      <Alert message={error} onDismiss={() => setError('')} />
      <Alert type="success" message={success} onDismiss={() => setSuccess('')} />

      {profile && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form onSubmit={handleSaveProfile} className="lg:col-span-8 space-y-6">
            <Card className="p-5 sm:p-6 space-y-4">
              <h3 className="text-sm font-bold font-heading text-[var(--cp-text)]">
                Basic Information
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Input
                  label="Full Name"
                  value={profile.fullName || ''}
                  onChange={(e) => setProfile({ ...profile, fullName: e.target.value })}
                />
                <Input
                  label="Headline"
                  placeholder="e.g. Full-Stack Engineer | Java & React"
                  value={profile.headline || ''}
                  onChange={(e) => setProfile({ ...profile, headline: e.target.value })}
                />
                <Input
                  label="Target Role"
                  placeholder="e.g. Senior Backend Engineer"
                  value={profile.targetRole || ''}
                  onChange={(e) => setProfile({ ...profile, targetRole: e.target.value })}
                />
                <Input
                  label="Target Compensation"
                  placeholder="e.g. $150k / 35 LPA"
                  value={profile.targetSalary || ''}
                  onChange={(e) => setProfile({ ...profile, targetSalary: e.target.value })}
                />
                <Input
                  label="Location"
                  placeholder="Bengaluru / San Francisco"
                  value={profile.location || ''}
                  onChange={(e) => setProfile({ ...profile, location: e.target.value })}
                />
                <Input
                  label="Years of Experience"
                  type="number"
                  min="0"
                  value={profile.yearsOfExperience ?? ''}
                  onChange={(e) => setProfile({ ...profile, yearsOfExperience: e.target.value })}
                />
                <Input
                  label="LinkedIn URL"
                  placeholder="https://linkedin.com/in/..."
                  value={profile.linkedinUrl || ''}
                  onChange={(e) => setProfile({ ...profile, linkedinUrl: e.target.value })}
                />
                <Input
                  label="GitHub URL"
                  placeholder="https://github.com/..."
                  value={profile.githubUrl || ''}
                  onChange={(e) => setProfile({ ...profile, githubUrl: e.target.value })}
                />
                <Input
                  label="Phone"
                  placeholder="+1 555-0199"
                  value={profile.phone || ''}
                  onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                />
                <Input
                  label="Portfolio URL"
                  placeholder="https://yourportfolio.dev"
                  value={profile.portfolioUrl || ''}
                  onChange={(e) => setProfile({ ...profile, portfolioUrl: e.target.value })}
                />
              </div>
              <Textarea
                label="Professional Summary"
                rows={3}
                value={profile.summary || ''}
                onChange={(e) => setProfile({ ...profile, summary: e.target.value })}
              />
            </Card>

            <Card className="p-5 sm:p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold font-heading text-[var(--cp-text)] flex items-center gap-2">
                  <Briefcase className="h-4 w-4 text-[#16866A]" />
                  Work Experience
                </h3>
                <Button size="sm" variant="secondary" onClick={addExperience}>
                  <Plus className="h-3.5 w-3.5" /> Add Role
                </Button>
              </div>
              {(profile.experience || []).length === 0 ? (
                <p className="text-xs text-[var(--cp-text-muted)]">
                  No work experience entries added yet.
                </p>
              ) : (
                <div className="space-y-4">
                  {profile.experience.map((exp, idx) => (
                    <div
                      key={idx}
                      className="rounded-xl border border-[var(--cp-border)] bg-[var(--cp-surface-muted)]/50 p-4 space-y-3"
                    >
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <Input
                          label="Company"
                          value={exp.company || ''}
                          onChange={(e) => updateExperience(idx, 'company', e.target.value)}
                        />
                        <Input
                          label="Role Title"
                          value={exp.title || ''}
                          onChange={(e) => updateExperience(idx, 'title', e.target.value)}
                        />
                        <Input
                          label="Start Date"
                          placeholder="Jan 2023"
                          value={exp.startDate || ''}
                          onChange={(e) => updateExperience(idx, 'startDate', e.target.value)}
                        />
                        <Input
                          label="End Date"
                          placeholder="Present"
                          value={exp.endDate || ''}
                          onChange={(e) => updateExperience(idx, 'endDate', e.target.value)}
                        />
                      </div>
                      <Textarea
                        label="Highlights"
                        rows={2}
                        value={exp.description || ''}
                        onChange={(e) => updateExperience(idx, 'description', e.target.value)}
                      />
                      <Button size="sm" variant="ghost" onClick={() => removeExperience(idx)}>
                        <Trash2 className="h-3.5 w-3.5 text-[#C9523D]" /> Remove
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </Card>

            <Card className="p-5 sm:p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold font-heading text-[var(--cp-text)] flex items-center gap-2">
                  <GraduationCap className="h-4 w-4 text-[#16866A]" />
                  Education
                </h3>
                <Button size="sm" variant="secondary" onClick={addEducation}>
                  <Plus className="h-3.5 w-3.5" /> Add Education
                </Button>
              </div>
              {(profile.education || []).length === 0 ? (
                <p className="text-xs text-[var(--cp-text-muted)]">
                  No education entries added yet.
                </p>
              ) : (
                <div className="space-y-4">
                  {profile.education.map((edu, idx) => (
                    <div
                      key={idx}
                      className="rounded-xl border border-[var(--cp-border)] bg-[var(--cp-surface-muted)]/50 p-4 space-y-3"
                    >
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <Input
                          label="Institution"
                          value={edu.institution || ''}
                          onChange={(e) => updateEducation(idx, 'institution', e.target.value)}
                        />
                        <Input
                          label="Degree"
                          placeholder="B.Tech / M.S."
                          value={edu.degree || ''}
                          onChange={(e) => updateEducation(idx, 'degree', e.target.value)}
                        />
                        <Input
                          label="Field of Study"
                          value={edu.fieldOfStudy || ''}
                          onChange={(e) => updateEducation(idx, 'fieldOfStudy', e.target.value)}
                        />
                        <Input
                          label="Graduation Year"
                          value={edu.endYear || ''}
                          onChange={(e) => updateEducation(idx, 'endYear', e.target.value)}
                        />
                      </div>
                      <Button size="sm" variant="ghost" onClick={() => removeEducation(idx)}>
                        <Trash2 className="h-3.5 w-3.5 text-[#C9523D]" /> Remove
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </Card>

            <Button type="submit" loading={saving}>
              <Save className="h-4 w-4" /> Save Profile Changes
            </Button>
          </form>

          <div className="lg:col-span-4 space-y-5">
            <Card variant="cream" className="p-5 space-y-4">
              <h3 className="text-sm font-bold font-heading text-[var(--cp-text)] flex items-center gap-2">
                <Wrench className="h-4 w-4 text-[#16866A]" />
                Skills Inventory ({(profile.skills || []).length})
              </h3>
              <form onSubmit={handleAddSkill} className="space-y-3">
                <Input
                  label="Skill Name"
                  required
                  placeholder="e.g. Spring Boot"
                  value={skillForm.name}
                  onChange={(e) => setSkillForm({ ...skillForm, name: e.target.value })}
                />
                <div className="grid grid-cols-2 gap-2.5">
                  <Select
                    label="Category"
                    value={skillForm.category}
                    onChange={(e) => setSkillForm({ ...skillForm, category: e.target.value })}
                  >
                    <option value="Backend">Backend</option>
                    <option value="Frontend">Frontend</option>
                    <option value="Cloud">Cloud</option>
                    <option value="Database">Database</option>
                    <option value="AI/ML">AI/ML</option>
                    <option value="Soft Skills">Soft Skills</option>
                  </Select>
                  <Select
                    label="Proficiency"
                    value={skillForm.proficiencyLevel}
                    onChange={(e) =>
                      setSkillForm({ ...skillForm, proficiencyLevel: e.target.value })
                    }
                  >
                    <option value="BEGINNER">Beginner</option>
                    <option value="INTERMEDIATE">Intermediate</option>
                    <option value="ADVANCED">Advanced</option>
                    <option value="EXPERT">Expert</option>
                  </Select>
                </div>
                <Button type="submit" variant="secondary" loading={addingSkill} className="w-full">
                  <Plus className="h-4 w-4" /> Add Skill
                </Button>
              </form>

              <div className="space-y-2 pt-2">
                {(profile.skills || []).map((sk) => (
                  <div
                    key={sk.id}
                    className="flex items-center justify-between rounded-lg border border-[var(--cp-border)] bg-[var(--cp-surface)] px-3 py-2"
                  >
                    <div>
                      <p className="text-xs font-semibold text-[var(--cp-text)]">{sk.name}</p>
                      <p className="text-[11px] text-[var(--cp-text-muted)]">
                        {sk.category} • {sk.proficiencyLevel}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveSkill(sk.id)}
                      className="p-1 text-[var(--cp-text-subtle)] hover:text-[#C9523D] cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}
