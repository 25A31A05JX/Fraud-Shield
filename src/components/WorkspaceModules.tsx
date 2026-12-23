import { useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Ban,
  CheckCircle2,
  Cpu,
  Download,
  FileSearch,
  FileUp,
  Flag,
  Lock,
  Mail,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Unlink
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from 'recharts';
import { apiFetch, formatDateTime, formatShortDate } from '../api';
import {
  DashboardData,
  DemoGmailAccount,
  Investigation,
  ModelMetrics,
  NavPage,
  SampleBankingEmail,
  UserProfile
} from '../types';
import { InvestigationReport } from './InvestigationReport';
import { RiskScoreMeter, VerdictLabel } from './VerdictBadge';

/* =========================================================================
   1. DASHBOARD
   ========================================================================= */

export function DashboardView({
  data,
  onNavigate,
  onOpenInvestigation
}: {
  data: DashboardData | null;
  onNavigate: (page: NavPage) => void;
  onOpenInvestigation: (inv: Investigation) => void;
}) {
  if (!data) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-20 bg-slate-200/70 rounded-xl" />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-28 bg-slate-200/70 rounded-xl" />
          ))}
        </div>
        <div className="h-72 bg-slate-200/70 rounded-xl" />
      </div>
    );
  }

  const { user, stats, trend, categoryBreakdown, recentInvestigations, transactionOverview, recommendations } = data;

  return (
    <div className="space-y-6">
      {/* Personalized Greeting Header */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#0B1220]">
            Welcome back, {user.fullName}
          </h1>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 mt-1.5">
            <span className="font-mono text-slate-700">{user.id}</span>
            <span aria-hidden="true">·</span>
            <span>{user.email}</span>
            <span aria-hidden="true">·</span>
            <span>
              Gmail:{' '}
              <strong className={user.gmailMode === 'demo' ? 'text-[#1D4ED8]' : 'text-slate-700'}>
                {user.gmailMode === 'demo'
                  ? `Simulated Connected (${user.gmailConnectedEmail})`
                  : user.gmailMode === 'real'
                    ? `Connected (${user.gmailConnectedEmail})`
                    : 'Not Connected'}
              </strong>
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            onClick={() => onNavigate('investigate')}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
          >
            <FileSearch className="w-4 h-4" />
            <span>Investigate Email</span>
          </button>
          <button
            onClick={() => onNavigate('connect-email')}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-800 bg-white hover:bg-slate-50 border border-slate-300 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
          >
            <Mail className="w-4 h-4" />
            <span>Connect Email</span>
          </button>
        </div>
      </div>

      {/* 4 Dynamic KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Total Emails Analyzed</p>
          <p className="font-mono text-3xl font-bold text-[#0B1220] tabular-nums mt-2">
            {stats.totalAnalyzed}
          </p>
          <p className="text-xs text-slate-500 mt-1.5 tabular-nums">
            Avg risk score: {stats.avgRiskScore}/100
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-emerald-700">Genuine-Looking Emails</p>
          <p className="font-mono text-3xl font-bold text-emerald-700 tabular-nums mt-2">
            {stats.genuineCount}
          </p>
          <p className="text-xs text-slate-500 mt-1.5 tabular-nums">
            {stats.totalAnalyzed > 0 ? Math.round((stats.genuineCount / stats.totalAnalyzed) * 100) : 0}% of total scans
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-amber-700">Suspicious Emails</p>
          <p className="font-mono text-3xl font-bold text-amber-700 tabular-nums mt-2">
            {stats.suspiciousCount}
          </p>
          <p className="text-xs text-slate-500 mt-1.5">Requires domain verification</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-red-700">High-Risk Phishing Alerts</p>
          <p className="font-mono text-3xl font-bold text-red-700 tabular-nums mt-2">
            {stats.highRiskCount}
          </p>
          <p className="text-xs text-slate-500 mt-1.5 tabular-nums">
            {stats.criticalTransactions} critical transaction alert{stats.criticalTransactions === 1 ? '' : 's'}
          </p>
        </div>
      </div>

      {/* Empty state CTA for brand new users */}
      {stats.totalAnalyzed === 0 && (
        <div className="bg-white border border-slate-200 rounded-xl p-8 text-center">
          <div className="w-12 h-12 rounded-xl bg-blue-50 text-[#1D4ED8] flex items-center justify-center mx-auto mb-4">
            <Mail className="w-6 h-6" />
          </div>
          <h2 className="font-display text-lg font-bold text-[#0B1220] mb-1.5">
            Your workspace is ready for your first scan
          </h2>
          <p className="text-sm text-slate-600 max-w-md mx-auto mb-5">
            Every account starts clean and isolated. Connect Demo Gmail to retrieve realistic banking alerts or paste a suspicious email to inspect it with the ML engine.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <button
              onClick={() => onNavigate('connect-email')}
              className="px-4 py-2 text-sm font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg cursor-pointer"
            >
              Connect Demo Gmail
            </button>
            <button
              onClick={() => onNavigate('investigate')}
              className="px-4 py-2 text-sm font-medium text-slate-800 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg cursor-pointer"
            >
              Try Sample Banking Emails
            </button>
          </div>
        </div>
      )}

      {/* Interactive Analytics Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6">
          <div className="mb-4">
            <h2 className="font-display text-base font-semibold text-[#0B1220]">
              7-Day Email Detection Activity
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Dynamic counts grouped by verdict from your saved investigations
            </p>
          </div>
          <div className="h-[260px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={trend} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="day" tick={{ fontSize: 12, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{ borderRadius: 8, border: '1px solid #E2E8F0', fontSize: 12 }}
                />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="genuine" name="Genuine" stackId="a" fill="#15803D" radius={[0, 0, 0, 0]} />
                <Bar dataKey="suspicious" name="Suspicious" stackId="a" fill="#D97706" radius={[0, 0, 0, 0]} />
                <Bar dataKey="highRisk" name="High-Risk" stackId="a" fill="#DC2626" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6">
          <div className="mb-4">
            <h2 className="font-display text-base font-semibold text-[#0B1220]">
              Banking Categories Scanned
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Distribution across detected financial message types
            </p>
          </div>
          {categoryBreakdown.length === 0 ? (
            <div className="h-[260px] flex items-center justify-center text-sm text-slate-400">
              No categories recorded yet
            </div>
          ) : (
            <div className="h-[260px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={categoryBreakdown}
                  layout="vertical"
                  margin={{ top: 4, right: 16, left: 4, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" horizontal={false} />
                  <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                  <YAxis
                    type="category"
                    dataKey="name"
                    width={140}
                    tick={{ fontSize: 11, fill: '#334155' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip contentStyle={{ borderRadius: 8, border: '1px solid #E2E8F0', fontSize: 12 }} />
                  <Bar dataKey="count" name="Emails" fill="#1D4ED8" radius={[0, 4, 4, 0]} barSize={18} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>

      {/* Recent Activity & Security Recommendations */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
            <h2 className="font-display text-base font-semibold text-[#0B1220]">
              Recent Investigation Activity
            </h2>
            <button
              onClick={() => onNavigate('history')}
              className="text-xs font-semibold text-[#1D4ED8] hover:text-[#1E40AF] cursor-pointer"
            >
              View full history
            </button>
          </div>
          {recentInvestigations.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-500">
              Analyzed emails will appear here automatically.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-[#F6F8FB] text-xs font-medium text-slate-500 border-b border-slate-200">
                  <tr>
                    <th className="px-6 py-3">Subject &amp; Sender</th>
                    <th className="px-4 py-3">Verdict</th>
                    <th className="px-4 py-3">Risk</th>
                    <th className="px-4 py-3 text-right">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {recentInvestigations.map((inv) => (
                    <tr
                      key={inv.id}
                      onClick={() => onOpenInvestigation(inv)}
                      className="hover:bg-slate-50 transition-colors cursor-pointer"
                    >
                      <td className="px-6 py-3.5 max-w-[280px]">
                        <p className="font-medium text-slate-900 truncate">{inv.subject}</p>
                        <p className="font-mono text-xs text-slate-500 truncate mt-0.5">{inv.senderEmail}</p>
                      </td>
                      <td className="px-4 py-3.5">
                        <VerdictLabel verdict={inv.verdict} compact />
                      </td>
                      <td className="px-4 py-3.5">
                        <RiskScoreMeter score={inv.riskScore} />
                      </td>
                      <td className="px-4 py-3.5 text-right font-mono text-xs text-slate-500 whitespace-nowrap tabular-nums">
                        {formatShortDate(inv.createdAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="lg:col-span-4 space-y-5">
          {/* Recommendations */}
          <div className="bg-white border border-slate-200 rounded-xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display text-base font-semibold text-[#0B1220]">
                Security Recommendations
              </h2>
              <button
                onClick={() => onNavigate('recommendations')}
                className="text-xs font-semibold text-[#1D4ED8] hover:text-[#1E40AF] cursor-pointer"
              >
                All tips
              </button>
            </div>
            <div className="space-y-4">
              {recommendations.map((rec, i) => (
                <div key={i} className="pb-3.5 border-b border-slate-100 last:border-0 last:pb-0">
                  <p className={`text-xs font-semibold mb-1 ${
                    rec.priority === 'High'
                      ? 'text-red-700'
                      : rec.priority === 'Medium'
                        ? 'text-amber-700'
                        : 'text-[#1D4ED8]'
                  }`}>
                    {rec.priority} Priority
                  </p>
                  <p className="text-sm font-medium text-slate-900">{rec.title}</p>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">{rec.detail}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Transaction Overview */}
          <div className="bg-white border border-slate-200 rounded-xl p-6">
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-display text-base font-semibold text-[#0B1220]">
                Transaction Security Overview
              </h2>
              <button
                onClick={() => onNavigate('transactions')}
                className="text-xs font-semibold text-[#1D4ED8] hover:text-[#1E40AF] cursor-pointer"
              >
                Inspect
              </button>
            </div>
            {transactionOverview.length === 0 ? (
              <p className="text-xs text-slate-500">No transaction emails extracted yet.</p>
            ) : (
              <div className="divide-y divide-slate-100">
                {transactionOverview.slice(0, 4).map((t) => (
                  <div key={t.id} className="py-2.5 flex items-center justify-between gap-2 text-xs">
                    <div className="min-w-0">
                      <p className="font-medium text-slate-900 truncate">
                        {t.transactionDetails.paymentRail || t.bankingCategory}
                      </p>
                      <p className="text-slate-500 truncate">{t.transactionStatus}</p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="font-mono font-semibold text-slate-900 tabular-nums">
                        {t.transactionDetails.amountText || '—'}
                      </p>
                      <p className={`font-medium ${
                        t.transactionDetails.riskLevel === 'Critical' || t.transactionDetails.riskLevel === 'High'
                          ? 'text-red-700'
                          : t.transactionDetails.riskLevel === 'Medium'
                            ? 'text-amber-700'
                            : 'text-emerald-700'
                      }`}>
                        {t.transactionDetails.riskLevel} risk
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

/* =========================================================================
   2. CONNECT EMAIL (Mode A: Demo + Mode B: Real Gmail OAuth Blueprint)
   ========================================================================= */

export function ConnectEmailView({
  user,
  demoAccounts,
  onUserUpdated,
  onDataChanged
}: {
  user: UserProfile;
  demoAccounts: DemoGmailAccount[];
  onUserUpdated: (user: UserProfile) => void;
  onDataChanged: () => void;
}) {
  const [selectedAccount, setSelectedAccount] = useState(
    demoAccounts[0]?.email || 'personal.banking.demo@gmail.com'
  );
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [retrievedCount, setRetrievedCount] = useState<number | null>(null);

  const handleConnectDemo = async () => {
    setBusy(true);
    setError(null);
    setFeedback(null);
    try {
      const data = await apiFetch<{ user: UserProfile; message: string }>('/api/gmail/connect-demo', {
        method: 'POST',
        body: JSON.stringify({ email: selectedAccount })
      });
      onUserUpdated(data.user);
      setFeedback(data.message);
      onDataChanged();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to connect demo inbox.');
    } finally {
      setBusy(false);
    }
  };

  const handleDisconnect = async () => {
    setBusy(true);
    setError(null);
    setFeedback(null);
    try {
      const data = await apiFetch<{ user: UserProfile; message: string }>('/api/gmail/disconnect', {
        method: 'POST'
      });
      onUserUpdated(data.user);
      setFeedback(data.message);
      onDataChanged();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to disconnect.');
    } finally {
      setBusy(false);
    }
  };

  const handleRetrieveSamples = async (count: number) => {
    setBusy(true);
    setError(null);
    setFeedback(null);
    try {
      const data = await apiFetch<{ importedCount: number; message: string }>('/api/gmail/fetch-demo', {
        method: 'POST',
        body: JSON.stringify({ count })
      });
      setRetrievedCount(data.importedCount);
      setFeedback(data.message);
      onDataChanged();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not retrieve demo emails.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-[#0B1220]">Connect Gmail</h1>
        <p className="text-sm text-slate-600 mt-1">
          Choose between immediate simulated banking email retrieval (Mode A) or review the official read-only Google OAuth 2.0 integration architecture (Mode B).
        </p>
      </div>

      {feedback && (
        <div className="px-4 py-3 rounded-lg bg-emerald-50 border border-emerald-200 text-sm text-emerald-800">
          {feedback}
        </div>
      )}
      {error && (
        <div className="px-4 py-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-800">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
        {/* MODE A: Demo Simulated Connection */}
        <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col">
          <div className="flex items-start justify-between gap-4 mb-4">
            <div>
              <p className="text-xs font-semibold text-[#1D4ED8] mb-1">
                Mode A · Simulated Email Connection
              </p>
              <h2 className="font-display text-lg font-bold text-[#0B1220]">
                Demo Gmail Connection
              </h2>
            </div>
            <span className={`text-xs font-semibold whitespace-nowrap ${
              user.gmailMode === 'demo' ? 'text-emerald-700' : 'text-slate-500'
            }`}>
              {user.gmailMode === 'demo' ? 'Connected (Demo)' : 'Disconnected'}
            </span>
          </div>

          <p className="text-sm text-slate-600 leading-relaxed mb-5">
            Works immediately with zero Google API credentials. Retrieves curated banking-only sample emails (never presented as real Gmail inbox data).
          </p>

          {user.gmailMode === 'demo' ? (
            <div className="space-y-4 flex-1 flex flex-col justify-between">
              <div className="p-4 rounded-lg bg-[#F6F8FB] border border-slate-200 space-y-1.5 text-sm">
                <p className="text-xs text-slate-500">Active Simulated Account</p>
                <p className="font-mono font-semibold text-slate-900">{user.gmailConnectedEmail}</p>
                {user.gmailConnectedAt && (
                  <p className="text-xs text-slate-500">Connected {formatDateTime(user.gmailConnectedAt)}</p>
                )}
              </div>

              <div className="space-y-2.5">
                <button
                  onClick={() => handleRetrieveSamples(4)}
                  disabled={busy}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg cursor-pointer disabled:opacity-60"
                >
                  <Download className="w-4 h-4" />
                  <span>{busy ? 'Retrieving & analyzing...' : 'Retrieve & Scan 4 Banking Emails'}</span>
                </button>
                <button
                  onClick={() => handleRetrieveSamples(12)}
                  disabled={busy}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium text-slate-800 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg cursor-pointer disabled:opacity-60"
                >
                  <RefreshCw className="w-4 h-4" />
                  <span>Scan Full Demo Inbox (12 Samples)</span>
                </button>
                <button
                  onClick={handleDisconnect}
                  disabled={busy}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium text-red-700 hover:bg-red-50 rounded-lg cursor-pointer"
                >
                  <Unlink className="w-4 h-4" />
                  <span>Disconnect Demo Gmail</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-4 flex-1 flex flex-col justify-between">
              <div className="space-y-2.5">
                <p className="text-xs font-medium text-slate-700">Select a simulated Google account</p>
                {demoAccounts.map((acc) => (
                  <label
                    key={acc.email}
                    className={`flex items-start gap-3 p-3.5 rounded-lg border cursor-pointer transition-colors ${
                      selectedAccount === acc.email
                        ? 'border-[#1D4ED8] bg-blue-50/40'
                        : 'border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <input
                      type="radio"
                      name="demo-account"
                      checked={selectedAccount === acc.email}
                      onChange={() => setSelectedAccount(acc.email)}
                      className="mt-1 text-[#1D4ED8]"
                    />
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-slate-900">{acc.label}</p>
                      <p className="font-mono text-xs text-slate-500">{acc.email}</p>
                      <p className="text-xs text-slate-600 mt-0.5">{acc.description}</p>
                    </div>
                  </label>
                ))}
              </div>

              <button
                onClick={handleConnectDemo}
                disabled={busy}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg cursor-pointer disabled:opacity-60"
              >
                <Mail className="w-4 h-4" />
                <span>{busy ? 'Connecting...' : 'Connect Demo Gmail'}</span>
              </button>
            </div>
          )}

          {retrievedCount !== null && (
            <p className="text-xs text-slate-500 mt-3 pt-3 border-t border-slate-100">
              Latest simulated fetch processed {retrievedCount} banking email{retrievedCount === 1 ? '' : 's'} into your isolated Analysis History.
            </p>
          )}
        </div>

        {/* MODE B: Real Gmail Integration Architecture */}
        <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-start justify-between gap-4 mb-4">
              <div>
                <p className="text-xs font-semibold text-slate-500 mb-1">
                  Mode B · Official Google OAuth 2.0
                </p>
                <h2 className="font-display text-lg font-bold text-[#0B1220]">
                  Real Gmail API Integration
                </h2>
              </div>
              <span className="text-xs font-medium text-amber-700 whitespace-nowrap">
                Not Configured
              </span>
            </div>

            <p className="text-sm text-slate-600 leading-relaxed mb-5">
              Prepared for official read-only Gmail access via Google OAuth 2.0. FraudShield never requests your Gmail password and never presents simulated demo records as live Gmail inbox messages.
            </p>

            <div className="space-y-3 text-sm mb-6">
              <div className="p-3.5 rounded-lg bg-[#F6F8FB] border border-slate-200">
                <p className="text-xs font-medium text-slate-500 mb-1">Minimum Read-Only Scope</p>
                <code className="text-xs text-slate-900 break-all">
                  https://www.googleapis.com/auth/gmail.readonly
                </code>
              </div>

              <ol className="space-y-2 text-xs text-slate-600 list-decimal list-inside leading-relaxed">
                <li>User clicks Connect Real Gmail and authorizes via Google sign-in.</li>
                <li>User explicitly grants read-only access to banking alert messages.</li>
                <li>OAuth bearer token is kept in memory only (never stored in localStorage).</li>
                <li>Only financial/banking emails are filtered for fraud &amp; transaction review.</li>
              </ol>
            </div>
          </div>

          <div className="p-4 rounded-lg bg-slate-50 border border-slate-200">
            <div className="flex items-start gap-2.5 text-xs text-slate-700">
              <Lock className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
              <p className="leading-relaxed">
                Google OAuth credentials are not connected in this standalone demo environment. Continue using <strong>Mode A: Demo Gmail Connection</strong> to test full banking email ingestion and ML fraud scoring without external setup.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* =========================================================================
   3. EMAIL INVESTIGATION (Paste, Upload .eml, Sample Gallery)
   ========================================================================= */

export function EmailInvestigationView({
  samples,
  geminiConfigured,
  onInvestigated
}: {
  samples: SampleBankingEmail[];
  geminiConfigured: boolean;
  onInvestigated: (inv: Investigation) => void;
}) {
  const [tab, setTab] = useState<'paste' | 'upload' | 'samples'>('paste');
  const [senderName, setSenderName] = useState('');
  const [senderEmail, setSenderEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<Investigation | null>(null);
  const fileRef = useRef<HTMLInputElement | null>(null);
  const [uploadedName, setUploadedName] = useState<string | null>(null);

  const handleAnalyzePaste = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const data = await apiFetch<{ investigation: Investigation }>('/api/investigate', {
        method: 'POST',
        body: JSON.stringify({
          senderName: senderName.trim(),
          senderEmail: senderEmail.trim(),
          subject: subject.trim(),
          body: body.trim(),
          source: 'paste'
        })
      });
      setResult(data.investigation);
      onInvestigated(data.investigation);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Investigation failed.');
    } finally {
      setBusy(false);
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    setUploadedName(file.name);
    setBusy(true);
    try {
      const rawContent = await file.text();
      const data = await apiFetch<{ investigation: Investigation }>('/api/investigate/upload', {
        method: 'POST',
        body: JSON.stringify({ fileName: file.name, rawContent })
      });
      setResult(data.investigation);
      onInvestigated(data.investigation);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to parse EML file.');
    } finally {
      setBusy(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  const handleRunSample = async (sample: SampleBankingEmail) => {
    setError(null);
    setBusy(true);
    try {
      const data = await apiFetch<{ investigation: Investigation }>('/api/investigate', {
        method: 'POST',
        body: JSON.stringify({
          senderName: sample.senderName,
          senderEmail: sample.senderEmail,
          subject: sample.subject,
          body: sample.body,
          receivedDate: sample.receivedDate,
          source: 'sample'
        })
      });
      setResult(data.investigation);
      onInvestigated(data.investigation);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to analyze sample email.');
    } finally {
      setBusy(false);
    }
  };

  const downloadSampleEml = (sample: SampleBankingEmail) => {
    const eml = `From: "${sample.senderName}" <${sample.senderEmail}>\r\nSubject: ${sample.subject}\r\nDate: ${new Date(sample.receivedDate).toUTCString()}\r\nContent-Type: text/plain; charset=UTF-8\r\n\r\n${sample.body}`;
    const blob = new Blob([eml], { type: 'message/rfc822' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${sample.id.toLowerCase()}.eml`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#0B1220]">Email Investigation</h1>
          <p className="text-sm text-slate-600 mt-1">
            Inspect banking emails via paste input, .eml file upload, or realistic pre-built samples.
          </p>
        </div>

        {/* Segmented functional filter tabs */}
        <div className="inline-flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg self-start">
          {[
            { id: 'paste', label: 'Paste Email' },
            { id: 'upload', label: 'Upload .eml' },
            { id: 'samples', label: 'Sample Emails' }
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => {
                setTab(t.id as 'paste' | 'upload' | 'samples');
                setError(null);
              }}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                tab === t.id ? 'bg-white text-[#0B1220] shadow-sm' : 'text-slate-600 hover:text-[#0B1220]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="px-4 py-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-800">
          {error}
        </div>
      )}

      {/* Paste Tab */}
      {tab === 'paste' && (
        <form onSubmit={handleAnalyzePaste} className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-800 mb-1" htmlFor="inv-sender-name">
                Sender Display Name <span className="text-slate-400 font-normal">(optional)</span>
              </label>
              <input
                id="inv-sender-name"
                type="text"
                value={senderName}
                onChange={(e) => setSenderName(e.target.value)}
                placeholder="e.g. HDFC Bank KYC Desk"
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600/30 focus:border-[#1D4ED8]"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-800 mb-1" htmlFor="inv-sender-email">
                Sender Email Address
              </label>
              <input
                id="inv-sender-email"
                type="email"
                required
                value={senderEmail}
                onChange={(e) => setSenderEmail(e.target.value)}
                placeholder="alerts@example-bank-verify.xyz"
                className="w-full px-3.5 py-2.5 text-sm font-mono bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600/30 focus:border-[#1D4ED8]"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-800 mb-1" htmlFor="inv-subject">
              Email Subject
            </label>
            <input
              id="inv-subject"
              type="text"
              required
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="e.g. URGENT: Your Account Will Be Blocked in 24 Hours"
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600/30 focus:border-[#1D4ED8]"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-800 mb-1" htmlFor="inv-body">
              Email Content
            </label>
            <textarea
              id="inv-body"
              rows={7}
              required
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="Paste the full banking email text here including any URLs or transaction reference IDs..."
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600/30 focus:border-[#1D4ED8] leading-relaxed"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <button
              type="button"
              onClick={() => {
                const s = samples[1];
                if (s) {
                  setSenderName(s.senderName);
                  setSenderEmail(s.senderEmail);
                  setSubject(s.subject);
                  setBody(s.body);
                }
              }}
              className="text-xs font-medium text-[#1D4ED8] hover:text-[#1E40AF] cursor-pointer"
            >
              Load phishing example into form
            </button>
            <button
              type="submit"
              disabled={busy}
              className="inline-flex items-center gap-2 px-6 py-2.5 text-sm font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg transition-colors cursor-pointer disabled:opacity-60"
            >
              <FileSearch className="w-4 h-4" />
              <span>{busy ? 'Analyzing email...' : 'Run Fraud Investigation'}</span>
            </button>
          </div>
        </form>
      )}

      {/* Upload .eml Tab */}
      {tab === 'upload' && (
        <div className="bg-white border border-slate-200 rounded-xl p-8">
          <div className="border-2 border-dashed border-slate-300 rounded-xl p-10 text-center">
            <div className="w-12 h-12 rounded-xl bg-blue-50 text-[#1D4ED8] flex items-center justify-center mx-auto mb-4">
              <FileUp className="w-6 h-6" />
            </div>
            <h3 className="font-display text-base font-semibold text-[#0B1220] mb-1">
              Upload an RFC-822 (.eml) banking email file
            </h3>
            <p className="text-sm text-slate-500 max-w-md mx-auto mb-5">
              Headers, sender domain, embedded URLs, and transaction references are extracted safely as plain text. Embedded HTML and scripts are never executed.
            </p>
            <input
              ref={fileRef}
              type="file"
              accept=".eml,.txt"
              onChange={handleFileChange}
              className="hidden"
            />
            <div className="flex flex-wrap justify-center gap-3">
              <button
                onClick={() => fileRef.current?.click()}
                disabled={busy}
                className="px-5 py-2.5 text-sm font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg cursor-pointer disabled:opacity-60"
              >
                {busy ? 'Parsing file...' : 'Choose .eml File'}
              </button>
              {samples[3] && (
                <button
                  onClick={() => downloadSampleEml(samples[3])}
                  className="px-4 py-2.5 text-sm font-medium text-slate-800 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg cursor-pointer"
                >
                  Download Sample .eml to Test
                </button>
              )}
            </div>
            {uploadedName && (
              <p className="text-xs font-mono text-slate-500 mt-4">Last processed: {uploadedName}</p>
            )}
          </div>
        </div>
      )}

      {/* Sample Banking Emails Tab */}
      {tab === 'samples' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {samples.map((s) => (
            <div
              key={s.id}
              className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between gap-4"
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-xs mb-2">
                  <span className="font-mono text-slate-500">{s.id}</span>
                  <VerdictLabel verdict={s.expectedHint} compact />
                </div>
                <h3 className="font-display text-sm font-semibold text-[#0B1220] mb-1">
                  {s.label}
                </h3>
                <p className="text-xs text-slate-600 line-clamp-2 mb-2">{s.subject}</p>
                <p className="font-mono text-[11px] text-slate-500 truncate">{s.senderEmail}</p>
              </div>
              <div className="flex items-center justify-between gap-2 pt-3 border-t border-slate-100">
                <button
                  onClick={() => downloadSampleEml(s)}
                  className="text-xs text-slate-500 hover:text-slate-900 cursor-pointer"
                >
                  Save .eml
                </button>
                <button
                  onClick={() => handleRunSample(s)}
                  disabled={busy}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg cursor-pointer disabled:opacity-60"
                >
                  <span>Analyze Now</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Live Investigation Output */}
      {result && (
        <div className="pt-2">
          <h2 className="font-display text-lg font-bold text-[#0B1220] mb-3">
            Investigation Result
          </h2>
          <InvestigationReport
            investigation={result}
            geminiConfigured={geminiConfigured}
            onStatusUpdated={(updated) => {
              setResult(updated);
              onInvestigated(updated);
            }}
          />
        </div>
      )}
    </div>
  );
}

/* =========================================================================
   4. FRAUD DETECTION ENGINE (Real ML Metrics & Explainability)
   ========================================================================= */

export function FraudDetectionView({ metrics }: { metrics: ModelMetrics | null }) {
  if (!metrics) {
    return <div className="h-64 bg-slate-200/70 rounded-xl animate-pulse" />;
  }

  const tokenChartData = [
    ...metrics.topFraudTokens.slice(0, 6).map((t) => ({ token: t.token, score: t.weight, type: 'Fraud signal' })),
    ...metrics.topGenuineTokens.slice(0, 6).map((t) => ({ token: t.token, score: -t.weight, type: 'Genuine signal' }))
  ];

  const cm = metrics.confusionMatrix;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-[#0B1220]">AI/ML Fraud Detection Engine</h1>
        <p className="text-sm text-slate-600 mt-1">
          Live validation metrics computed at server startup from our TF-IDF ensemble classifier and header forensics suite.
        </p>
      </div>

      {/* Real Model KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs text-slate-500">Holdout Accuracy</p>
          <p className="font-mono text-3xl font-bold text-[#0B1220] tabular-nums mt-2">{metrics.accuracy}%</p>
          <p className="text-xs text-slate-500 mt-1">{metrics.validationSamples} validation emails</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs text-slate-500">Precision</p>
          <p className="font-mono text-3xl font-bold text-[#0B1220] tabular-nums mt-2">{metrics.precision}%</p>
          <p className="text-xs text-slate-500 mt-1">Low false-positive rate</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs text-slate-500">Recall</p>
          <p className="font-mono text-3xl font-bold text-[#0B1220] tabular-nums mt-2">{metrics.recall}%</p>
          <p className="text-xs text-slate-500 mt-1">Phishing capture rate</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs text-slate-500">F1 Score</p>
          <p className="font-mono text-3xl font-bold text-[#1D4ED8] tabular-nums mt-2">{metrics.f1Score}%</p>
          <p className="text-xs text-slate-500 mt-1">{metrics.vocabularySize} TF-IDF features</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Ensemble Architecture */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6">
          <div className="flex items-center gap-2 mb-4">
            <Cpu className="w-4 h-4 text-[#1D4ED8]" />
            <h2 className="font-display text-base font-semibold text-[#0B1220]">
              Ensemble Architecture &amp; Weights
            </h2>
          </div>
          <div className="divide-y divide-slate-100">
            {metrics.modelsUsed.map((m) => (
              <div key={m.name} className="py-4 first:pt-0 last:pb-0">
                <div className="flex items-center justify-between mb-1.5">
                  <h3 className="text-sm font-semibold text-slate-900">{m.name}</h3>
                  <span className="font-mono text-xs font-semibold text-[#1D4ED8] tabular-nums">{m.weight}% weight</span>
                </div>
                <p className="text-xs text-slate-600 mb-2">{m.description}</p>
                <div className="h-1.5 bg-slate-200 rounded-full overflow-hidden">
                  <div className="h-full bg-[#1D4ED8]" style={{ width: `${m.weight}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Confusion Matrix */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6">
          <h2 className="font-display text-base font-semibold text-[#0B1220] mb-1">
            Validation Confusion Matrix
          </h2>
          <p className="text-xs text-slate-500 mb-5">
            Stratified 80/20 holdout evaluation across {metrics.trainingSamples} banking emails
          </p>
          <div className="grid grid-cols-2 gap-3 text-center">
            <div className="p-5 rounded-lg bg-emerald-50 border border-emerald-200">
              <p className="text-xs font-medium text-emerald-800">True Positives</p>
              <p className="font-mono text-3xl font-bold text-emerald-800 tabular-nums mt-1">{cm.truePositives}</p>
              <p className="text-[11px] text-emerald-700 mt-1">Phishing caught</p>
            </div>
            <div className="p-5 rounded-lg bg-slate-50 border border-slate-200">
              <p className="text-xs font-medium text-slate-600">False Positives</p>
              <p className="font-mono text-3xl font-bold text-slate-900 tabular-nums mt-1">{cm.falsePositives}</p>
              <p className="text-[11px] text-slate-500 mt-1">Genuine flagged</p>
            </div>
            <div className="p-5 rounded-lg bg-slate-50 border border-slate-200">
              <p className="text-xs font-medium text-slate-600">False Negatives</p>
              <p className="font-mono text-3xl font-bold text-slate-900 tabular-nums mt-1">{cm.falseNegatives}</p>
              <p className="text-[11px] text-slate-500 mt-1">Phishing missed</p>
            </div>
            <div className="p-5 rounded-lg bg-blue-50 border border-blue-200">
              <p className="text-xs font-medium text-blue-900">True Negatives</p>
              <p className="font-mono text-3xl font-bold text-blue-900 tabular-nums mt-1">{cm.trueNegatives}</p>
              <p className="text-[11px] text-blue-800 mt-1">Genuine verified</p>
            </div>
          </div>
        </div>
      </div>

      {/* Learned Token Weights */}
      <div className="bg-white border border-slate-200 rounded-xl p-6">
        <h2 className="font-display text-base font-semibold text-[#0B1220] mb-1">
          Top Learned Feature Weights (Logistic Regression)
        </h2>
        <p className="text-xs text-slate-500 mb-4">
          Positive weights drive fraud/phishing classification (red); negative weights characterize genuine bank alerts (green).
        </p>
        <div className="h-[340px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={tokenChartData}
              layout="vertical"
              margin={{ top: 4, right: 24, left: 20, bottom: 4 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" horizontal={false} />
              <XAxis type="number" tick={{ fontSize: 11, fill: '#64748B' }} />
              <YAxis type="category" dataKey="token" width={130} tick={{ fontSize: 12, fill: '#1E293B' }} />
              <Tooltip contentStyle={{ borderRadius: 8, border: '1px solid #E2E8F0', fontSize: 12 }} />
              <Bar dataKey="score" name="Weight" radius={[4, 4, 4, 4]}>
                {tokenChartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.score >= 0 ? '#DC2626' : '#15803D'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

/* =========================================================================
   5. TRANSACTION SECURITY
   ========================================================================= */

export function TransactionSecurityView({
  investigations,
  onStatusUpdated,
  onOpenInvestigation
}: {
  investigations: Investigation[];
  onStatusUpdated: (updated: Investigation) => void;
  onOpenInvestigation: (inv: Investigation) => void;
}) {
  const [filterRisk, setFilterRisk] = useState<'All' | 'Critical' | 'High' | 'Medium' | 'Low'>('All');
  const [busyId, setBusyId] = useState<string | null>(null);

  const txnEmails = investigations.filter((i) => i.transactionDetails?.detected);
  const filtered = filterRisk === 'All'
    ? txnEmails
    : txnEmails.filter((i) => i.transactionDetails.riskLevel === filterRisk);

  const riskCounts = [
    { name: 'Critical', count: txnEmails.filter((i) => i.transactionDetails.riskLevel === 'Critical').length, color: '#B91C1C' },
    { name: 'High', count: txnEmails.filter((i) => i.transactionDetails.riskLevel === 'High').length, color: '#DC2626' },
    { name: 'Medium', count: txnEmails.filter((i) => i.transactionDetails.riskLevel === 'Medium').length, color: '#D97706' },
    { name: 'Low', count: txnEmails.filter((i) => i.transactionDetails.riskLevel === 'Low').length, color: '#15803D' }
  ];

  const updateStatus = async (id: string, status: string) => {
    setBusyId(id);
    try {
      const data = await apiFetch<{ investigation: Investigation }>(`/api/transactions/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status })
      });
      onStatusUpdated(data.investigation);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#0B1220]">Transaction Security</h1>
          <p className="text-sm text-slate-600 mt-1">
            Inspect extracted payment rails, amounts, reference IDs, anomaly indicators, and protective actions.
          </p>
        </div>

        <div className="inline-flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg self-start">
          {(['All', 'Critical', 'High', 'Medium', 'Low'] as const).map((r) => (
            <button
              key={r}
              onClick={() => setFilterRisk(r)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                filterRisk === r ? 'bg-white text-[#0B1220] shadow-sm' : 'text-slate-600 hover:text-[#0B1220]'
              }`}
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      {/* Risk Distribution Bar */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6">
          <h2 className="font-display text-base font-semibold text-[#0B1220] mb-4">
            Transaction Risk Distribution
          </h2>
          <div className="h-[200px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={riskCounts} margin={{ top: 4, right: 8, left: -24, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#475569' }} axisLine={false} tickLine={false} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ borderRadius: 8, border: '1px solid #E2E8F0', fontSize: 12 }} />
                <Bar dataKey="count" name="Transactions" radius={[4, 4, 0, 0]} barSize={34}>
                  {riskCounts.map((c, idx) => (
                    <Cell key={idx} fill={c.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-7 grid grid-cols-2 gap-4">
          <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between">
            <p className="text-xs text-slate-500">Transactions Extracted</p>
            <p className="font-mono text-3xl font-bold text-[#0B1220] tabular-nums">{txnEmails.length}</p>
            <p className="text-xs text-slate-500">Across UPI, Wire, NEFT, Card &amp; PayPal</p>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between">
            <p className="text-xs text-red-700">High &amp; Critical Alerts</p>
            <p className="font-mono text-3xl font-bold text-red-700 tabular-nums">
              {txnEmails.filter((i) => ['Critical', 'High'].includes(i.transactionDetails.riskLevel)).length}
            </p>
            <p className="text-xs text-slate-500">Verify strictly inside official bank app</p>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between">
            <p className="text-xs text-slate-500">Blocked / Reported</p>
            <p className="font-mono text-3xl font-bold text-[#0B1220] tabular-nums">
              {txnEmails.filter((i) => ['Blocked', 'Reported Phishing'].includes(i.transactionStatus)).length}
            </p>
            <p className="text-xs text-slate-500">Protective actions recorded</p>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between">
            <p className="text-xs text-emerald-700">Verified Safe</p>
            <p className="font-mono text-3xl font-bold text-emerald-700 tabular-nums">
              {txnEmails.filter((i) => i.transactionStatus === 'Verified Safe').length}
            </p>
            <p className="text-xs text-slate-500">Confirmed legitimate activity</p>
          </div>
        </div>
      </div>

      {/* Transaction Ledger */}
      <div className="space-y-4">
        {filtered.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-xl p-10 text-center text-sm text-slate-500">
            No transactions match the selected risk filter. Analyze banking emails containing amounts or payment references to populate this ledger.
          </div>
        ) : (
          filtered.map((item) => {
            const td = item.transactionDetails;
            return (
              <div key={item.id} className="bg-white border border-slate-200 rounded-xl p-6">
                <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4 pb-4 border-b border-slate-100">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-slate-500 mb-1.5">
                      <span className="font-mono">{item.id}</span>
                      <span aria-hidden="true">·</span>
                      <span>{td.paymentRail || 'Banking Notice'}</span>
                      <span aria-hidden="true">·</span>
                      <span>Status: <strong className="text-slate-800">{item.transactionStatus}</strong></span>
                      {td.urgencyWindow && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="text-red-700 font-medium">Urgency: {td.urgencyWindow}</span>
                        </>
                      )}
                    </div>
                    <button
                      onClick={() => onOpenInvestigation(item)}
                      className="font-display text-base font-semibold text-[#0B1220] hover:text-[#1D4ED8] text-left cursor-pointer"
                    >
                      {item.subject}
                    </button>
                    <p className="font-mono text-xs text-slate-500 mt-1">
                      Sender: {item.senderEmail}
                      {td.referenceIds.length > 0 && ` · Ref: ${td.referenceIds.join(', ')}`}
                    </p>
                  </div>

                  <div className="flex items-center gap-5 shrink-0">
                    <div className="text-right">
                      <p className="font-mono text-xl font-bold text-[#0B1220] tabular-nums">
                        {td.amountText || 'N/A'}
                      </p>
                      <span className={`inline-flex items-center gap-1 text-xs font-semibold ${
                        td.riskLevel === 'Critical' || td.riskLevel === 'High'
                          ? 'text-red-700'
                          : td.riskLevel === 'Medium'
                            ? 'text-amber-700'
                            : 'text-emerald-700'
                      }`}>
                        {td.riskLevel === 'Critical' || td.riskLevel === 'High' ? (
                          <ShieldAlert className="w-3.5 h-3.5" />
                        ) : td.riskLevel === 'Medium' ? (
                          <AlertTriangle className="w-3.5 h-3.5" />
                        ) : (
                          <CheckCircle2 className="w-3.5 h-3.5" />
                        )}
                        {td.riskLevel} Risk ({td.riskScore}/100)
                      </span>
                    </div>
                  </div>
                </div>

                <div className="pt-4 grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
                  <div className="lg:col-span-8">
                    <p className="text-xs font-semibold text-slate-600 mb-1.5">Anomaly Assessment</p>
                    <ul className="space-y-1 text-xs text-slate-700">
                      {td.anomalyIndicators.map((ind, i) => (
                        <li key={i}>· {ind}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="lg:col-span-4 flex flex-wrap lg:justify-end gap-2">
                    <button
                      onClick={() => updateStatus(item.id, 'Verified Safe')}
                      disabled={busyId === item.id}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-emerald-800 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-md cursor-pointer"
                    >
                      <ShieldCheck className="w-3.5 h-3.5" />
                      <span>Safe</span>
                    </button>
                    <button
                      onClick={() => updateStatus(item.id, 'Blocked')}
                      disabled={busyId === item.id}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-red-800 bg-red-50 hover:bg-red-100 border border-red-200 rounded-md cursor-pointer"
                    >
                      <Ban className="w-3.5 h-3.5" />
                      <span>Block</span>
                    </button>
                    <button
                      onClick={() => updateStatus(item.id, 'Reported Phishing')}
                      disabled={busyId === item.id}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-800 bg-slate-100 hover:bg-slate-200 border border-slate-300 rounded-md cursor-pointer"
                    >
                      <Flag className="w-3.5 h-3.5" />
                      <span>Report</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
