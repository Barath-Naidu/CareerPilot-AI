import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Cpu, KeyRound, RefreshCw, Save, ShieldAlert } from 'lucide-react';
import api, { extractErrorMessage } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import {
  Alert,
  Badge,
  Button,
  Card,
  Input,
  PageHeader,
  Select,
  Skeleton,
} from '../components/ui';

export default function SettingsPage() {
  const { refreshUser, logout } = useAuth();
  const { setTheme } = useTheme();
  const navigate = useNavigate();

  const [settings, setSettings] = useState(null);
  const [aiStatus, setAiStatus] = useState(null);
  const [prefs, setPrefs] = useState({
    fullName: '',
    themePreference: 'light',
    emailNotifications: true,
  });
  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '' });
  const [deletePassword, setDeletePassword] = useState('');

  const [loading, setLoading] = useState(true);
  const [savingPrefs, setSavingPrefs] = useState(false);
  const [savingPw, setSavingPw] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const loadSettings = async () => {
    try {
      const [sRes, aiRes] = await Promise.all([api.get('/settings'), api.get('/ai/status')]);
      setSettings(sRes.data);
      setAiStatus(aiRes.data);
      setPrefs({
        fullName: sRes.data.fullName || '',
        themePreference: sRes.data.themePreference || 'light',
        emailNotifications: Boolean(sRes.data.emailNotifications),
      });
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSettings();
  }, []);

  const handleSavePrefs = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSavingPrefs(true);
    try {
      const res = await api.put('/settings/preferences', prefs);
      setSettings(res.data);
      setTheme(res.data.themePreference);
      await refreshUser();
      setSuccess('Preferences saved.');
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setSavingPrefs(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSavingPw(true);
    try {
      await api.put('/settings/password', pwForm);
      setPwForm({ currentPassword: '', newPassword: '' });
      setSuccess('Password updated successfully.');
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setSavingPw(false);
    }
  };

  const handleDeleteAccount = async (e) => {
    e.preventDefault();
    if (!deletePassword) return;
    setError('');
    setDeleting(true);
    try {
      await api.delete('/settings/account', { data: { password: deletePassword } });
      await logout();
      navigate('/register');
    } catch (err) {
      setError(extractErrorMessage(err));
      setDeleting(false);
    }
  };

  const refreshAi = async () => {
    try {
      const res = await api.get('/ai/status');
      setAiStatus(res.data);
    } catch (err) {
      setError(extractErrorMessage(err));
    }
  };

  if (loading) {
    return <Skeleton className="h-96" />;
  }

  return (
    <div className="max-w-3xl space-y-6">
      <PageHeader
        title="Settings & Account Management"
        description="Manage your appearance, security credentials, and local Ollama AI connection."
      />

      <Alert message={error} onDismiss={() => setError('')} />
      <Alert type="success" message={success} onDismiss={() => setSuccess('')} />

      <Card variant="forest" className="p-5 sm:p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold font-heading text-[#F7F4EA] flex items-center gap-2">
            <Cpu className="h-4 w-4 text-[#69C9A5]" />
            Local AI Engine (Ollama)
          </h3>
          <Button size="sm" variant="secondary" onClick={refreshAi}>
            <RefreshCw className="h-3.5 w-3.5" /> Check Connection
          </Button>
        </div>
        <div className="rounded-xl bg-[#1B4B3E] border border-white/10 p-4 space-y-2 text-xs">
          <div className="flex items-center justify-between">
            <span className="text-[#B8CEC5]">Status</span>
            <Badge color={aiStatus?.reachable && aiStatus?.modelAvailable ? 'mint' : 'coral'}>
              {aiStatus?.reachable && aiStatus?.modelAvailable ? 'Connected & Ready' : 'Unavailable'}
            </Badge>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-[#B8CEC5]">Endpoint</span>
            <span className="font-mono text-[#F7F4EA]">{settings?.ollamaBaseUrl}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-[#B8CEC5]">Configured Model</span>
            <span className="font-mono text-[#F7F4EA]">{settings?.ollamaModel}</span>
          </div>
          {aiStatus?.message && <p className="text-[#B8CEC5] pt-1">{aiStatus.message}</p>}
        </div>
      </Card>

      <Card className="p-5 sm:p-6">
        <h3 className="text-sm font-bold font-heading text-[var(--cp-text)] mb-4">
          Application Preferences
        </h3>
        <form onSubmit={handleSavePrefs} className="space-y-4">
          <Input
            label="Full Name"
            value={prefs.fullName}
            onChange={(e) => setPrefs({ ...prefs, fullName: e.target.value })}
          />
          <Select
            label="Theme Preference"
            value={prefs.themePreference}
            onChange={(e) => setPrefs({ ...prefs, themePreference: e.target.value })}
          >
            <option value="light">Warm Ivory (Light)</option>
            <option value="dark">Deep Forest (Dark)</option>
            <option value="system">System Default</option>
          </Select>
          <label className="flex items-center gap-2 text-xs text-[var(--cp-text-muted)] cursor-pointer">
            <input
              type="checkbox"
              checked={prefs.emailNotifications}
              onChange={(e) => setPrefs({ ...prefs, emailNotifications: e.target.checked })}
              className="rounded accent-[#16866A]"
            />
            Enable follow-up and roadmap reminders
          </label>
          <Button type="submit" loading={savingPrefs}>
            <Save className="h-4 w-4" /> Save Preferences
          </Button>
        </form>
      </Card>

      <Card className="p-5 sm:p-6">
        <h3 className="text-sm font-bold font-heading text-[var(--cp-text)] mb-4 flex items-center gap-2">
          <KeyRound className="h-4 w-4 text-[#16866A]" />
          Change Password
        </h3>
        <form onSubmit={handleChangePassword} className="space-y-4">
          <Input
            label="Current Password"
            type="password"
            required
            value={pwForm.currentPassword}
            onChange={(e) => setPwForm({ ...pwForm, currentPassword: e.target.value })}
          />
          <Input
            label="New Password (min. 8 characters)"
            type="password"
            required
            minLength={8}
            value={pwForm.newPassword}
            onChange={(e) => setPwForm({ ...pwForm, newPassword: e.target.value })}
          />
          <Button type="submit" variant="secondary" loading={savingPw}>
            Update Password
          </Button>
        </form>
      </Card>

      <Card className="p-5 sm:p-6 border-[#E98B70]/50">
        <h3 className="text-sm font-bold font-heading text-[#C9523D] dark:text-[#E98B70] mb-2 flex items-center gap-2">
          <ShieldAlert className="h-4 w-4" />
          Danger Zone — Delete Account
        </h3>
        <p className="text-xs text-[var(--cp-text-muted)] mb-4">
          Permanently deletes your user account, uploaded resumes, AI analyses, roadmaps, interviews, and application history.
        </p>
        <form onSubmit={handleDeleteAccount} className="flex flex-col sm:flex-row gap-3">
          <div className="flex-1">
            <Input
              type="password"
              required
              placeholder="Confirm your password to delete account"
              value={deletePassword}
              onChange={(e) => setDeletePassword(e.target.value)}
            />
          </div>
          <Button type="submit" variant="danger" loading={deleting}>
            Delete Account
          </Button>
        </form>
      </Card>
    </div>
  );
}
