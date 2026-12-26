import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  Briefcase,
  Compass,
  Cpu,
  FileText,
  Kanban,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquareCode,
  Moon,
  Settings,
  Sparkles,
  Sun,
  Target,
  UserCheck,
  X,
} from 'lucide-react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/resumes', label: 'Resumes & ATS', icon: FileText },
  { to: '/jobs', label: 'Job Matching', icon: Briefcase },
  { to: '/skill-gaps', label: 'Skill Gaps', icon: Target },
  { to: '/roadmaps', label: 'Roadmaps', icon: Compass },
  { to: '/interviews', label: 'Mock Interviews', icon: MessageSquareCode },
  { to: '/applications', label: 'Applications', icon: Kanban },
  { to: '/profile', label: 'Profile & Skills', icon: UserCheck },
  { to: '/settings', label: 'Settings', icon: Settings },
];

export default function AppLayout() {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [aiStatus, setAiStatus] = useState(null);

  useEffect(() => {
    setSidebarOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    let active = true;
    api
      .get('/ai/status')
      .then((res) => {
        if (active) setAiStatus(res.data);
      })
      .catch(() => {
        if (active) {
          setAiStatus({ reachable: false, modelAvailable: false, model: 'qwen2.5:7b' });
        }
      });
    return () => {
      active = false;
    };
  }, []);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const handleToggleTheme = () => {
    const nextTheme = theme === 'dark' ? 'light' : 'dark';
    toggleTheme();
    api.put('/settings/preferences', { themePreference: nextTheme }).catch(() => {
      // Theme still persisted in localStorage if network call fails
    });
  };

  const currentNav = NAV_ITEMS.find((n) => location.pathname.startsWith(n.to));

  return (
    <div className="min-h-screen flex bg-[var(--cp-bg)] text-[var(--cp-text)]">
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-[#153D32]/60 backdrop-blur-xs lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 flex flex-col bg-[var(--cp-sidebar-bg)] text-[var(--cp-sidebar-text)] border-r border-white/10 transition-transform duration-200 lg:static lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="h-16 flex items-center justify-between px-5 border-b border-white/10">
          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="h-8 w-8 rounded-lg bg-[#16866A] flex items-center justify-center text-[#F7F4EA] shadow-xs group-hover:bg-[#69C9A5] group-hover:text-[#153D32] transition-colors">
              <Sparkles className="h-4 w-4" />
            </div>
            <div>
              <span className="text-sm font-bold tracking-tight text-[#F7F4EA] font-heading">
                CareerPilot
              </span>
              <span className="ml-1 text-xs font-semibold text-[#69C9A5]">AI</span>
            </div>
          </Link>
          <button
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden p-1.5 rounded-lg text-[#B8CEC5] hover:bg-white/10 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-medium transition-all duration-150 ${
                    isActive
                      ? 'bg-[#16866A] text-[#F7F4EA] shadow-xs'
                      : 'text-[#B8CEC5] hover:bg-white/8 hover:text-[#F7F4EA]'
                  }`
                }
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="p-3.5 border-t border-white/10 space-y-3">
          <div className="rounded-lg bg-[var(--cp-sidebar-surface)] border border-white/10 p-3">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-xs font-medium text-[#F7F4EA]">
                <Cpu className="h-3.5 w-3.5 text-[#69C9A5]" />
                Local AI
              </span>
              <span
                className={`inline-flex items-center gap-1.5 text-[11px] font-medium ${
                  aiStatus?.reachable && aiStatus?.modelAvailable
                    ? 'text-[#69C9A5]'
                    : 'text-[#D8B875]'
                }`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    aiStatus?.reachable && aiStatus?.modelAvailable
                      ? 'bg-[#69C9A5]'
                      : 'bg-[#E98B70]'
                  }`}
                />
                {aiStatus?.reachable && aiStatus?.modelAvailable ? 'Ready' : 'Offline'}
              </span>
            </div>
            <p className="mt-1 text-[11px] text-[#B8CEC5] truncate">
              {aiStatus?.model || 'qwen2.5:7b'}
            </p>
          </div>

          <div className="flex items-center justify-between gap-2 px-1">
            <div className="min-w-0">
              <p className="text-xs font-semibold text-[#F7F4EA] truncate">
                {user?.fullName || 'User'}
              </p>
              <p className="text-[11px] text-[#B8CEC5] truncate">
                {user?.email}
              </p>
            </div>
            <button
              onClick={handleLogout}
              title="Sign out"
              className="p-1.5 rounded-lg text-[#B8CEC5] hover:text-[#E98B70] hover:bg-white/10 transition-colors cursor-pointer"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 sticky top-0 z-20 flex items-center justify-between px-4 sm:px-6 lg:px-8 border-b border-[var(--cp-border)] bg-[var(--cp-bg)]/90 backdrop-blur-md">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-lg text-[var(--cp-text-muted)] hover:bg-[var(--cp-surface-muted)] cursor-pointer"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-[#16866A] hidden sm:inline-block" />
              <h1 className="text-sm sm:text-base font-bold text-[var(--cp-text)] font-heading">
                {currentNav?.label || 'CareerPilot AI'}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              to="/"
              className="hidden sm:inline-flex items-center text-xs font-medium text-[var(--cp-text-muted)] hover:text-[#16866A] px-2.5 py-1.5 rounded-lg hover:bg-[var(--cp-surface-muted)] transition-colors"
            >
              Overview
            </Link>
            <button
              onClick={handleToggleTheme}
              title="Toggle color theme"
              className="p-2 rounded-lg border border-[var(--cp-border)] bg-[var(--cp-surface)] text-[var(--cp-text-muted)] hover:text-[var(--cp-text)] hover:bg-[var(--cp-surface-muted)] transition-colors cursor-pointer"
            >
              {theme === 'dark' ? <Sun className="h-4 w-4 text-[#D8B875]" /> : <Moon className="h-4 w-4" />}
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto animate-fade-in">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
