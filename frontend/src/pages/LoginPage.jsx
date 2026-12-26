import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, CheckCircle2, ShieldCheck, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { extractErrorMessage } from '../api/client';
import { Alert, Button, Card, Input } from '../components/ui';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(email, password);
      navigate('/dashboard');
    } catch (err) {
      setError(extractErrorMessage(err, 'Invalid email or password'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-12 bg-[var(--cp-bg)]">
      <div className="hidden lg:flex lg:col-span-5 flex-col justify-between bg-[#153D32] text-[#F7F4EA] p-10">
        <Link to="/" className="flex items-center gap-2.5">
          <div className="h-9 w-9 rounded-lg bg-[#16866A] flex items-center justify-center text-[#F7F4EA]">
            <Sparkles className="h-4 w-4" />
          </div>
          <span className="text-lg font-bold font-heading tracking-tight">
            CareerPilot <span className="text-[#69C9A5]">AI</span>
          </span>
        </Link>

        <div className="space-y-6">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-[#D8B875]">
            <ShieldCheck className="h-3.5 w-3.5" /> Local-first Career Intelligence
          </span>
          <h2 className="text-3xl font-bold leading-tight font-heading">
            Navigate your next career move with clarity.
          </h2>
          <p className="text-sm text-[#B8CEC5] leading-relaxed">
            Resume ATS diagnostics, job description matching, skill gap roadmaps, and mock interviews powered by your private Qwen 2.5 7B workspace.
          </p>
          <ul className="space-y-3 text-sm text-[#EFEBDD]">
            {[
              'Real PDF extraction and ATS scoring',
              'Tailored skill gap & learning roadmaps',
              'Interactive mock interviews with structured grading',
            ].map((item) => (
              <li key={item} className="flex items-center gap-2.5">
                <CheckCircle2 className="h-4 w-4 text-[#69C9A5] shrink-0" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <p className="text-xs text-[#9DB8AE]">CareerPilot AI • Private Workspace</p>
      </div>

      <div className="lg:col-span-7 flex items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-md space-y-6 animate-fade-in">
          <div className="flex items-center justify-between lg:hidden">
            <Link to="/" className="flex items-center gap-2">
              <div className="h-8 w-8 rounded-lg bg-[#16866A] flex items-center justify-center text-[#F7F4EA]">
                <Sparkles className="h-4 w-4" />
              </div>
              <span className="text-base font-bold font-heading text-[var(--cp-text)]">
                CareerPilot AI
              </span>
            </Link>
            <Link to="/" className="text-xs font-medium text-[#16866A]">
              Back to home
            </Link>
          </div>

          <div className="space-y-1.5">
            <h1 className="text-2xl font-bold tracking-tight text-[var(--cp-text)] font-heading">
              Welcome back to CareerPilot AI
            </h1>
            <p className="text-sm text-[var(--cp-text-muted)]">
              Sign in to access your AI career workspace
            </p>
          </div>

          <Card className="p-6 sm:p-7">
            <form onSubmit={handleSubmit} className="space-y-4">
              <Alert message={error} onDismiss={() => setError('')} />

              <Input
                label="Email address"
                type="email"
                required
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />

              <Input
                label="Password"
                type="password"
                required
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />

              <Button type="submit" loading={loading} className="w-full">
                Sign in <ArrowRight className="h-4 w-4" />
              </Button>
            </form>

            <p className="mt-5 text-center text-xs text-[var(--cp-text-muted)]">
              Don&apos;t have an account?{' '}
              <Link to="/register" className="font-semibold text-[#16866A] hover:text-[#153D32] dark:hover:text-[#69C9A5]">
                Create one
              </Link>
            </p>
          </Card>
        </div>
      </div>
    </div>
  );
}
