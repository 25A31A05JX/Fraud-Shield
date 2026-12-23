import { useCallback, useEffect, useState } from 'react';
import {
  Bell,
  Cpu,
  CreditCard,
  FileSearch,
  History,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  Settings,
  Shield,
  ShieldCheck,
  User,
  X
} from 'lucide-react';
import { apiFetch, setAuthToken, setUnauthorizedHandler } from './api';
import {
  DashboardData,
  DemoGmailAccount,
  Investigation,
  ModelMetrics,
  NavPage,
  NotificationItem,
  SampleBankingEmail,
  UserProfile
} from './types';
import { WelcomePage } from './components/WelcomePage';
import { AuthMode, AuthViews } from './components/AuthViews';
import { InvestigationReport } from './components/InvestigationReport';
import {
  ConnectEmailView,
  DashboardView,
  EmailInvestigationView,
  FraudDetectionView,
  TransactionSecurityView
} from './components/WorkspaceModules';
import {
  AnalysisHistoryView,
  NotificationsView,
  ProfileView,
  SecurityRecommendationsView,
  SettingsView
} from './components/AccountModules';

type AppView = 'welcome' | 'auth' | 'workspace';

const NAV_ITEMS: Array<{ id: NavPage; label: string; icon: typeof LayoutDashboard }> = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'connect-email', label: 'Connect Email', icon: Mail },
  { id: 'investigate', label: 'Email Investigation', icon: FileSearch },
  { id: 'fraud-engine', label: 'Fraud Detection', icon: Cpu },
  { id: 'transactions', label: 'Transaction Security', icon: CreditCard },
  { id: 'history', label: 'Analysis History', icon: History },
  { id: 'recommendations', label: 'Security Recommendations', icon: ShieldCheck },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'profile', label: 'My Profile', icon: User },
  { id: 'settings', label: 'Settings', icon: Settings }
];

export default function App() {
  const [view, setView] = useState<AppView>('welcome');
  const [authMode, setAuthMode] = useState<AuthMode>('login');
  const [activePage, setActivePage] = useState<NavPage>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [demoCredentials, setDemoCredentials] = useState({
    email: 'demo@fraudshield.app',
    password: 'DemoUser@2026'
  });
  const [geminiConfigured, setGeminiConfigured] = useState(false);
  const [metrics, setMetrics] = useState<ModelMetrics | null>(null);

  const [user, setUser] = useState<UserProfile | null>(null);
  const [dashboard, setDashboard] = useState<DashboardData | null>(null);
  const [investigations, setInvestigations] = useState<Investigation[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [samples, setSamples] = useState<SampleBankingEmail[]>([]);
  const [demoAccounts, setDemoAccounts] = useState<DemoGmailAccount[]>([]);

  const [selectedInvestigation, setSelectedInvestigation] = useState<Investigation | null>(null);

  // Load public app metadata & real ML validation metrics on startup
  useEffect(() => {
    apiFetch<{
      demoCredentials: { email: string; password: string };
      geminiConfigured: boolean;
    }>('/api/meta')
      .then((meta) => {
        if (meta.demoCredentials) setDemoCredentials(meta.demoCredentials);
        setGeminiConfigured(Boolean(meta.geminiConfigured));
      })
      .catch(() => {});

    apiFetch<ModelMetrics>('/api/ml/metrics')
      .then((m) => setMetrics(m))
      .catch(() => {});
  }, []);

  const handleForcedSignOut = useCallback(() => {
    setAuthToken(null);
    setUser(null);
    setDashboard(null);
    setInvestigations([]);
    setNotifications([]);
    setSelectedInvestigation(null);
    setAuthMode('login');
    setView('auth');
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(handleForcedSignOut);
  }, [handleForcedSignOut]);

  const refreshWorkspace = useCallback(async () => {
    try {
      const [dashRes, histRes, notifRes, sampleRes, demoRes] = await Promise.all([
        apiFetch<DashboardData>('/api/dashboard'),
        apiFetch<{ investigations: Investigation[] }>('/api/history'),
        apiFetch<{ notifications: NotificationItem[] }>('/api/notifications'),
        apiFetch<{ samples: SampleBankingEmail[] }>('/api/samples'),
        apiFetch<{ accounts: DemoGmailAccount[] }>('/api/gmail/demo-accounts')
      ]);
      setDashboard(dashRes);
      setUser(dashRes.user);
      setInvestigations(histRes.investigations);
      setNotifications(notifRes.notifications);
      setSamples(sampleRes.samples);
      setDemoAccounts(demoRes.accounts);
    } catch (err) {
      console.error('Workspace sync error:', err);
    }
  }, []);

  const handleAuthenticated = async (authedUser: UserProfile, token: string) => {
    setAuthToken(token);
    setUser(authedUser);
    setActivePage('dashboard');
    setView('workspace');
    await refreshWorkspace();
  };

  const handleLogout = async () => {
    try {
      await apiFetch('/api/auth/logout', { method: 'POST' });
    } catch {
      // Ignore error on logout cleanup
    }
    setAuthToken(null);
    setUser(null);
    setDashboard(null);
    setInvestigations([]);
    setNotifications([]);
    setSelectedInvestigation(null);
    setMobileMenuOpen(false);
    setView('welcome');
  };

  const handleInvestigationUpdated = (updated: Investigation) => {
    setInvestigations((prev) => {
      const exists = prev.some((i) => i.id === updated.id);
      if (!exists) return [updated, ...prev];
      return prev.map((i) => (i.id === updated.id ? updated : i));
    });
    if (selectedInvestigation?.id === updated.id) {
      setSelectedInvestigation(updated);
    }
    refreshWorkspace();
  };

  const handleInvestigationDeleted = (id: string) => {
    setInvestigations((prev) => prev.filter((i) => i.id !== id));
    if (selectedInvestigation?.id === id) setSelectedInvestigation(null);
    refreshWorkspace();
  };

  const handleMarkRead = async (id: string) => {
    await apiFetch(`/api/notifications/${id}/read`, { method: 'PATCH' });
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, isRead: true } : n)));
    refreshWorkspace();
  };

  const handleMarkAllRead = async () => {
    await apiFetch('/api/notifications/read-all', { method: 'POST' });
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    refreshWorkspace();
  };

  const handleOpenInvestigationById = (id: string) => {
    const found = investigations.find((i) => i.id === id);
    if (found) setSelectedInvestigation(found);
  };

  const navigate = (page: NavPage) => {
    setActivePage(page);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (view === 'welcome') {
    return (
      <WelcomePage
        metrics={metrics}
        onGoRegister={() => {
          setAuthMode('register');
          setView('auth');
        }}
        onGoLogin={() => {
          setAuthMode('login');
          setView('auth');
        }}
        onDemoQuickEnter={() => {
          setAuthMode('login');
          setView('auth');
        }}
      />
    );
  }

  if (view === 'auth' || !user) {
    return (
      <AuthViews
        initialMode={authMode}
        demoCredentials={demoCredentials}
        onBackToWelcome={() => setView('welcome')}
        onAuthenticated={handleAuthenticated}
      />
    );
  }

  const unreadNotifs = notifications.filter((n) => !n.isRead).length;
  const activeNavMeta = NAV_ITEMS.find((i) => i.id === activePage) || NAV_ITEMS[0];

  const SidebarContent = (
    <div className="flex flex-col h-full bg-[#0B1220] text-slate-200 select-none">
      <div className="h-16 px-5 flex items-center justify-between border-b border-white/10">
        <button
          onClick={() => navigate('dashboard')}
          className="inline-flex items-center gap-2.5 text-white font-display font-bold text-lg tracking-tight cursor-pointer"
        >
          <Shield className="w-5 h-5 text-blue-400" />
          <span>FraudShield</span>
        </button>
        <button
          onClick={() => setMobileMenuOpen(false)}
          className="lg:hidden p-1.5 text-slate-400 hover:text-white cursor-pointer"
          aria-label="Close sidebar"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* User Summary */}
      <div className="px-5 py-4 border-b border-white/10">
        <p className="text-sm font-semibold text-white truncate">{user.fullName}</p>
        <p className="font-mono text-[11px] text-slate-400 mt-0.5">{user.id}</p>
      </div>

      {/* Navigation Items 1..10 */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-0.5">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activePage === item.id;
          return (
            <button
              key={item.id}
              onClick={() => navigate(item.id)}
              className={`w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                active
                  ? 'bg-[#1D4ED8] text-white'
                  : 'text-slate-300 hover:text-white hover:bg-white/10'
              }`}
            >
              <span className="inline-flex items-center gap-2.5 min-w-0">
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </span>
              {item.id === 'notifications' && unreadNotifs > 0 && (
                <span className={`font-mono text-[11px] font-semibold tabular-nums ${
                  active ? 'text-white' : 'text-blue-300'
                }`}>
                  {unreadNotifs}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Item 11: Logout */}
      <div className="p-3 border-t border-white/10">
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium text-slate-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
        >
          <LogOut className="w-4 h-4 shrink-0" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F6F8FB] flex">
      {/* Desktop Fixed Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 fixed inset-y-0 left-0 z-30">
        {SidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-black/50"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative w-64 max-w-[82vw] h-full z-10 shadow-xl">
            {SidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-64 min-w-0 flex flex-col">
        {/* Workspace Top Header */}
        <header className="sticky top-0 z-20 h-16 bg-white/95 backdrop-blur border-b border-slate-200 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 -ml-2 text-slate-600 hover:text-[#0B1220] cursor-pointer"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-sm min-w-0">
              <span className="text-slate-400 hidden sm:inline">FraudShield</span>
              <span className="text-slate-300 hidden sm:inline">/</span>
              <span className="font-display font-semibold text-[#0B1220] truncate">
                {activeNavMeta.label}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <span className="hidden md:inline text-xs text-slate-500">
              {user.email}
            </span>
            <button
              onClick={() => navigate('investigate')}
              className="px-3.5 py-1.5 text-xs font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
            >
              New Scan
            </button>
          </div>
        </header>

        {/* Active Module Viewport */}
        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 max-w-[1320px] w-full mx-auto">
          {activePage === 'dashboard' && (
            <DashboardView
              data={dashboard}
              onNavigate={navigate}
              onOpenInvestigation={(inv) => setSelectedInvestigation(inv)}
            />
          )}

          {activePage === 'connect-email' && (
            <ConnectEmailView
              user={user}
              demoAccounts={demoAccounts}
              onUserUpdated={(u) => setUser(u)}
              onDataChanged={refreshWorkspace}
            />
          )}

          {activePage === 'investigate' && (
            <EmailInvestigationView
              samples={samples}
              geminiConfigured={geminiConfigured}
              onInvestigated={handleInvestigationUpdated}
            />
          )}

          {activePage === 'fraud-engine' && (
            <FraudDetectionView metrics={metrics} />
          )}

          {activePage === 'transactions' && (
            <TransactionSecurityView
              investigations={investigations}
              onStatusUpdated={handleInvestigationUpdated}
              onOpenInvestigation={(inv) => setSelectedInvestigation(inv)}
            />
          )}

          {activePage === 'history' && (
            <AnalysisHistoryView
              investigations={investigations}
              onOpenInvestigation={(inv) => setSelectedInvestigation(inv)}
              onDeleted={handleInvestigationDeleted}
            />
          )}

          {activePage === 'recommendations' && (
            <SecurityRecommendationsView investigations={investigations} />
          )}

          {activePage === 'notifications' && (
            <NotificationsView
              notifications={notifications}
              onMarkRead={handleMarkRead}
              onMarkAllRead={handleMarkAllRead}
              onOpenInvestigationById={handleOpenInvestigationById}
            />
          )}

          {activePage === 'profile' && (
            <ProfileView user={user} onUserUpdated={(u) => setUser(u)} />
          )}

          {activePage === 'settings' && (
            <SettingsView user={user} onUserUpdated={(u) => setUser(u)} />
          )}
        </main>
      </div>

      {/* Modal Detail Viewer for any clicked Investigation */}
      {selectedInvestigation && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/55 backdrop-blur-[1px] flex items-start justify-center p-4 sm:p-6 overflow-y-auto"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelectedInvestigation(null);
          }}
        >
          <div className="w-full max-w-4xl my-4 shadow-2xl rounded-xl">
            <InvestigationReport
              investigation={selectedInvestigation}
              geminiConfigured={geminiConfigured}
              onClose={() => setSelectedInvestigation(null)}
              onStatusUpdated={handleInvestigationUpdated}
              onDeleted={handleInvestigationDeleted}
            />
          </div>
        </div>
      )}
    </div>
  );
}
