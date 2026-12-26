import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import api from '../api/client';
import { AuthProvider } from '../context/AuthContext';
import { ThemeProvider } from '../context/ThemeContext';
import AppLayout from '../components/AppLayout';
import { ProgressBar, ScoreRing, StatCard } from '../components/ui';
import ApplicationsPage from '../pages/ApplicationsPage';
import DashboardPage from '../pages/DashboardPage';
import InterviewsPage from '../pages/InterviewsPage';
import JobsPage from '../pages/JobsPage';
import LandingPage from '../pages/LandingPage';
import LoginPage from '../pages/LoginPage';
import ProfilePage from '../pages/ProfilePage';
import RegisterPage from '../pages/RegisterPage';
import ResumesPage from '../pages/ResumesPage';
import RoadmapsPage from '../pages/RoadmapsPage';
import SettingsPage from '../pages/SettingsPage';
import SkillGapsPage from '../pages/SkillGapsPage';

vi.mock('../api/client', async () => {
  const actual = await vi.importActual('../api/client');
  return {
    ...actual,
    default: {
      get: vi.fn(),
      post: vi.fn(),
      put: vi.fn(),
      patch: vi.fn(),
      delete: vi.fn(),
    },
  };
});

function renderWithProviders(ui, { route = '/' } = {}) {
  return render(
    <ThemeProvider>
      <AuthProvider>
        <MemoryRouter initialEntries={[route]}>{ui}</MemoryRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}

describe('CareerPilot UI components and full page audit', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
    localStorage.setItem('cp_token', 'test-jwt-token');
    localStorage.setItem(
      'cp_user',
      JSON.stringify({
        id: 1,
        fullName: 'Audit User',
        email: 'audit@example.com',
        themePreference: 'light',
      })
    );

    api.get.mockImplementation((url) => {
      if (url === '/auth/me') {
        return Promise.resolve({
          data: {
            id: 1,
            fullName: 'Audit User',
            email: 'audit@example.com',
            themePreference: 'light',
          },
        });
      }
      if (url === '/ai/status') {
        return Promise.resolve({
          data: { reachable: true, modelAvailable: true, model: 'qwen2.5:7b', baseUrl: 'http://localhost:11434' },
        });
      }
      if (url === '/dashboard') {
        return Promise.resolve({
          data: {
            resumeCount: 1,
            latestAtsScore: 84,
            jobCount: 1,
            matchCount: 1,
            averageMatchScore: 80,
            openSkillGapsCount: 2,
            resolvedSkillGapsCount: 1,
            roadmapCount: 1,
            averageRoadmapProgress: 50,
            completedTasksCount: 2,
            totalTasksCount: 4,
            interviewCount: 1,
            averageInterviewScore: 82,
            applicationCount: 1,
            applicationStatusBreakdown: { SAVED: 0, APPLIED: 1, SCREENING: 0, INTERVIEW: 0, OFFER: 0, REJECTED: 0 },
            atsScoreTrend: [],
            matchScoreTrend: [],
            interviewScoreTrend: [],
          },
        });
      }
      if (url === '/profile') {
        return Promise.resolve({
          data: {
            userId: 1,
            fullName: 'Audit User',
            email: 'audit@example.com',
            headline: 'Backend Engineer',
            targetRole: 'Senior Java Engineer',
            education: [],
            experience: [],
            skills: [{ id: 10, name: 'Java 25', category: 'Backend', proficiencyLevel: 'EXPERT' }],
          },
        });
      }
      if (url === '/applications/analytics') {
        return Promise.resolve({
          data: { totalApplications: 1, statusBreakdown: { APPLIED: 1 }, responseRate: 0, interviewRate: 0, offerRate: 0 },
        });
      }
      if (url === '/applications') {
        return Promise.resolve({
          data: [
            {
              id: 7,
              company: 'GreenLeaf',
              roleTitle: 'Backend Engineer',
              status: 'APPLIED',
              location: 'Remote',
              notes: 'Initial submit',
            },
          ],
        });
      }
      if (url === '/settings') {
        return Promise.resolve({
          data: {
            fullName: 'Audit User',
            email: 'audit@example.com',
            themePreference: 'light',
            emailNotifications: true,
            ollamaBaseUrl: 'http://localhost:11434',
            ollamaModel: 'qwen2.5:7b',
          },
        });
      }
      return Promise.resolve({ data: [] });
    });

    api.put.mockResolvedValue({ data: { themePreference: 'dark', fullName: 'Audit User', emailNotifications: true } });
  });

  it('renders StatCard, ProgressBar, and ScoreRing', () => {
    render(
      <>
        <StatCard title="Latest ATS" value="88/100" subtitle="2 resumes" />
        <ProgressBar value={75} label="Roadmap Completion" />
        <ScoreRing score={92} label="ATS Compatibility" />
      </>
    );
    expect(screen.getByText('Latest ATS')).toBeInTheDocument();
    expect(screen.getByText('75%')).toBeInTheDocument();
    expect(screen.getByText('92')).toBeInTheDocument();
  });

  it('renders LandingPage, LoginPage, and RegisterPage', () => {
    renderWithProviders(<LandingPage />);
    expect(screen.getByText(/Your Career\. Your Next Move\./i)).toBeInTheDocument();

    renderWithProviders(<LoginPage />);
    expect(screen.getByText('Welcome back to CareerPilot AI')).toBeInTheDocument();

    renderWithProviders(<RegisterPage />);
    expect(screen.getByText('Create your CareerPilot AI account')).toBeInTheDocument();
  });

  it('renders DashboardPage with profile completion and welcome message', async () => {
    renderWithProviders(<DashboardPage />);
    await waitFor(() => {
      expect(screen.getByText(/Audit\./)).toBeInTheDocument();
    });
    expect(screen.getByText('Profile Completion')).toBeInTheDocument();
    expect(screen.getByText('Latest ATS Score')).toBeInTheDocument();
  });

  it('supports editing an application in ApplicationsPage', async () => {
    renderWithProviders(<ApplicationsPage />);
    await waitFor(() => {
      expect(screen.getByText('Backend Engineer')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByTitle('Edit application'));
    expect(screen.getByText('Edit Application')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /update application/i })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /update application/i }));
    await waitFor(() => {
      expect(api.put).toHaveBeenCalledWith('/applications/7', expect.objectContaining({ company: 'GreenLeaf' }));
    });
  });

  it('persists theme toggle in AppLayout and renders all workspace pages cleanly', async () => {
    render(
      <ThemeProvider>
        <AuthProvider>
          <MemoryRouter initialEntries={['/settings']}>
            <Routes>
              <Route element={<AppLayout />}>
                <Route path="/settings" element={<SettingsPage />} />
                <Route path="/resumes" element={<ResumesPage />} />
                <Route path="/jobs" element={<JobsPage />} />
                <Route path="/skill-gaps" element={<SkillGapsPage />} />
                <Route path="/roadmaps" element={<RoadmapsPage />} />
                <Route path="/interviews" element={<InterviewsPage />} />
                <Route path="/profile" element={<ProfilePage />} />
              </Route>
            </Routes>
          </MemoryRouter>
        </AuthProvider>
      </ThemeProvider>
    );

    await waitFor(() => {
      expect(screen.getByText('Connected & Ready')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByTitle('Toggle color theme'));
    await waitFor(() => {
      expect(api.put).toHaveBeenCalledWith('/settings/preferences', { themePreference: 'dark' });
    });
    expect(document.documentElement.classList.contains('dark')).toBe(true);
  });

  it('renders Resumes, Jobs, SkillGaps, Roadmaps, Interviews, and Profile empty/loaded states', async () => {
    const pages = [
      { ui: <ResumesPage />, text: 'Resumes & AI ATS Studio' },
      { ui: <JobsPage />, text: 'Job Descriptions & Resume Matching' },
      { ui: <SkillGapsPage />, text: 'Skill Gap Analysis' },
      { ui: <RoadmapsPage />, text: 'Personalized Learning Roadmaps' },
      { ui: <InterviewsPage />, text: 'AI Mock Interviews' },
      { ui: <ProfilePage />, text: 'Profile, Experience & Skills' },
    ];

    for (const p of pages) {
      const { unmount } = renderWithProviders(p.ui);
      await waitFor(() => {
        expect(screen.getByText(p.text)).toBeInTheDocument();
      });
      unmount();
    }
  });
});
