import { useState } from 'react';
import {
  AlertTriangle,
  Bell,
  CheckCheck,
  Download,
  Lock,
  Search,
  ShieldCheck,
  Trash2,
  UserCheck
} from 'lucide-react';
import { apiFetch, formatDateTime, formatShortDate } from '../api';
import { Investigation, NotificationItem, UserProfile, Verdict } from '../types';
import { RiskScoreMeter, VerdictLabel } from './VerdictBadge';

/* =========================================================================
   6. ANALYSIS HISTORY
   ========================================================================= */

export function AnalysisHistoryView({
  investigations,
  onOpenInvestigation,
  onDeleted
}: {
  investigations: Investigation[];
  onOpenInvestigation: (inv: Investigation) => void;
  onDeleted: (id: string) => void;
}) {
  const [search, setSearch] = useState('');
  const [verdictFilter, setVerdictFilter] = useState<'All' | Verdict>('All');
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);

  const filtered = investigations.filter((i) => {
    if (verdictFilter !== 'All' && i.verdict !== verdictFilter) return false;
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      i.subject.toLowerCase().includes(q) ||
      i.senderEmail.toLowerCase().includes(q) ||
      i.bankingCategory.toLowerCase().includes(q) ||
      i.id.toLowerCase().includes(q)
    );
  });

  const exportCsv = () => {
    const header = ['ID', 'Date', 'Source', 'Category', 'Sender', 'Subject', 'Verdict', 'Risk Score', 'Confidence', 'Transaction Status'];
    const escape = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`;
    const rows = filtered.map((i) => [
      i.id,
      i.createdAt,
      i.source,
      i.bankingCategory,
      i.senderEmail,
      i.subject,
      i.verdict,
      i.riskScore,
      i.confidence,
      i.transactionStatus
    ]);
    const csv = [header.map(escape).join(','), ...rows.map((r) => r.map(escape).join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `fraudshield-history-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const confirmDelete = async (id: string) => {
    await apiFetch(`/api/history/${id}`, { method: 'DELETE' });
    setDeleteTarget(null);
    onDeleted(id);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#0B1220]">Analysis History</h1>
          <p className="text-sm text-slate-600 mt-1">
            Private, searchable ledger of every banking email you have investigated.
          </p>
        </div>

        <button
          onClick={exportCsv}
          disabled={filtered.length === 0}
          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-800 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg cursor-pointer disabled:opacity-50 self-start"
        >
          <Download className="w-4 h-4" />
          <span>Download CSV</span>
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col md:flex-row gap-3 md:items-center justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by subject, sender, ID, or category..."
            className="w-full pl-9 pr-3 py-2 text-sm bg-[#F6F8FB] border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600/30 focus:border-[#1D4ED8]"
          />
        </div>

        <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg overflow-x-auto">
          {(['All', 'Genuine', 'Suspicious', 'High-Risk Phishing'] as const).map((v) => (
            <button
              key={v}
              onClick={() => setVerdictFilter(v)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md whitespace-nowrap cursor-pointer ${
                verdictFilter === v ? 'bg-white text-[#0B1220] shadow-sm' : 'text-slate-600 hover:text-[#0B1220]'
              }`}
            >
              {v}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-500">
            No analysis records match your current search or filter.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#F6F8FB] text-xs font-medium text-slate-500 border-b border-slate-200">
                <tr>
                  <th className="px-5 py-3">ID &amp; Date</th>
                  <th className="px-4 py-3">Subject &amp; Sender</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Verdict</th>
                  <th className="px-4 py-3">Risk Score</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((inv) => (
                  <tr key={inv.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-5 py-3.5 whitespace-nowrap">
                      <p className="font-mono text-xs font-medium text-slate-900">{inv.id}</p>
                      <p className="text-xs text-slate-500 tabular-nums">{formatShortDate(inv.createdAt)}</p>
                    </td>
                    <td className="px-4 py-3.5 max-w-[290px]">
                      <button
                        onClick={() => onOpenInvestigation(inv)}
                        className="font-medium text-slate-900 hover:text-[#1D4ED8] text-left truncate block w-full cursor-pointer"
                      >
                        {inv.subject}
                      </button>
                      <p className="font-mono text-xs text-slate-500 truncate mt-0.5">{inv.senderEmail}</p>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-slate-600 whitespace-nowrap">
                      {inv.bankingCategory}
                    </td>
                    <td className="px-4 py-3.5">
                      <VerdictLabel verdict={inv.verdict} compact />
                    </td>
                    <td className="px-4 py-3.5">
                      <RiskScoreMeter score={inv.riskScore} />
                    </td>
                    <td className="px-4 py-3.5 text-right whitespace-nowrap">
                      {deleteTarget === inv.id ? (
                        <div className="inline-flex items-center gap-2 text-xs">
                          <button
                            onClick={() => confirmDelete(inv.id)}
                            className="px-2 py-1 bg-red-600 text-white rounded hover:bg-red-700 cursor-pointer"
                          >
                            Confirm
                          </button>
                          <button
                            onClick={() => setDeleteTarget(null)}
                            className="px-2 py-1 border border-slate-300 rounded hover:bg-slate-100 cursor-pointer"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <div className="inline-flex items-center gap-3">
                          <button
                            onClick={() => onOpenInvestigation(inv)}
                            className="text-xs font-semibold text-[#1D4ED8] hover:text-[#1E40AF] cursor-pointer"
                          >
                            Report
                          </button>
                          <button
                            onClick={() => setDeleteTarget(inv.id)}
                            className="text-slate-400 hover:text-red-700 cursor-pointer"
                            aria-label={`Delete ${inv.id}`}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

/* =========================================================================
   7. SECURITY RECOMMENDATIONS
   ========================================================================= */

export function SecurityRecommendationsView({
  investigations
}: {
  investigations: Investigation[];
}) {
  const highRiskCount = investigations.filter((i) => i.verdict === 'High-Risk Phishing').length;
  const suspiciousUrls = investigations.reduce(
    (sum, i) => sum + i.extractedUrls.filter((u) => u.suspicious).length,
    0
  );
  const upiTraps = investigations.filter((i) =>
    i.redFlags.some((f) => f.toLowerCase().includes('collect-request') || f.toLowerCase().includes('upi pin'))
  ).length;

  const guidelines = [
    {
      title: 'Never enter your UPI PIN, ATM PIN, or OTP to receive funds',
      detail: 'Refunds, cashback, and buyer payments are credited automatically. Entering a PIN or approving a collect request always debits money from your account.'
    },
    {
      title: 'Type your bank URL directly into your browser',
      detail: 'Treat links inside KYC warnings, wire-cancellation notices, and password-expiry emails as untrusted until you verify status inside your official banking app.'
    },
    {
      title: 'Inspect the exact sender domain after the @ symbol',
      detail: 'Attackers use subtle lookalike domains (e.g., chasse-alert-support.top or hdfcbank-secure-verify.xyz) and free providers like @gmail.com to mimic official institutions.'
    },
    {
      title: 'Call back only via official card or website numbers',
      detail: 'Ignore phone numbers embedded inside urgent fraud alert emails. Flip over your debit/credit card and call the printed helpline directly.'
    },
    {
      title: 'Enable strong multi-factor authentication (MFA)',
      detail: 'Protect both your primary email inbox and bank login with authenticator apps or hardware security keys so stolen passwords alone cannot expose accounts.'
    },
    {
      title: 'Report phishing and freeze compromised cards immediately',
      detail: 'If credentials or card CVVs were entered on an unverified page, freeze the card immediately, reset NetBanking credentials, and file a fraud dispute.'
    }
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-[#0B1220]">Security Recommendations</h1>
        <p className="text-sm text-slate-600 mt-1">
          Personalized protection priorities generated from your investigation patterns plus core banking defense guidelines.
        </p>
      </div>

      {/* Personalized Dynamic Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs text-red-700 font-medium">Active Phishing Exposure</p>
          <p className="font-mono text-2xl font-bold text-[#0B1220] tabular-nums mt-1.5">
            {highRiskCount} alert{highRiskCount === 1 ? '' : 's'}
          </p>
          <p className="text-xs text-slate-500 mt-1">Quarantine flagged senders before replying.</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs text-amber-700 font-medium">Suspicious Links Detected</p>
          <p className="font-mono text-2xl font-bold text-[#0B1220] tabular-nums mt-1.5">
            {suspiciousUrls} URL{suspiciousUrls === 1 ? '' : 's'}
          </p>
          <p className="text-xs text-slate-500 mt-1">Kept defanged and inert in all reports.</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs text-[#1D4ED8] font-medium">UPI Collect-Trap Patterns</p>
          <p className="font-mono text-2xl font-bold text-[#0B1220] tabular-nums mt-1.5">
            {upiTraps} detected
          </p>
          <p className="text-xs text-slate-500 mt-1">Decline unexpected collect prompts immediately.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {guidelines.map((g, idx) => (
          <div key={idx} className="bg-white border border-slate-200 rounded-xl p-6">
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-lg bg-blue-50 text-[#1D4ED8] flex items-center justify-center shrink-0 font-mono text-xs font-bold">
                0{idx + 1}
              </div>
              <div>
                <h2 className="font-display text-sm font-semibold text-[#0B1220] mb-1.5">{g.title}</h2>
                <p className="text-sm text-slate-600 leading-relaxed">{g.detail}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* =========================================================================
   8. NOTIFICATIONS
   ========================================================================= */

export function NotificationsView({
  notifications,
  onMarkRead,
  onMarkAllRead,
  onOpenInvestigationById
}: {
  notifications: NotificationItem[];
  onMarkRead: (id: string) => void;
  onMarkAllRead: () => void;
  onOpenInvestigationById: (id: string) => void;
}) {
  const unreadCount = notifications.filter((n) => !n.isRead).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#0B1220]">Notifications</h1>
          <p className="text-sm text-slate-600 mt-1">
            Real-time phishing alerts, transaction status updates, and email connection events.
          </p>
        </div>

        {unreadCount > 0 && (
          <button
            onClick={onMarkAllRead}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-800 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg cursor-pointer self-start"
          >
            <CheckCheck className="w-4 h-4" />
            <span>Mark all read ({unreadCount})</span>
          </button>
        )}
      </div>

      <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-100 overflow-hidden">
        {notifications.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-500">
            You have no notifications yet. High-risk alerts will appear here automatically.
          </div>
        ) : (
          notifications.map((n) => (
            <div
              key={n.id}
              className={`p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4 transition-colors ${
                n.isRead ? 'bg-white' : 'bg-blue-50/40'
              }`}
            >
              <div className="flex items-start gap-3.5 min-w-0">
                <div className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                  n.type === 'high_risk'
                    ? 'bg-red-50 text-red-700'
                    : n.type === 'suspicious'
                      ? 'bg-amber-50 text-amber-700'
                      : 'bg-blue-50 text-[#1D4ED8]'
                }`}>
                  {n.type === 'high_risk' || n.type === 'suspicious' ? (
                    <AlertTriangle className="w-4 h-4" />
                  ) : (
                    <Bell className="w-4 h-4" />
                  )}
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-semibold text-[#0B1220]">{n.title}</h3>
                    {!n.isRead && (
                      <span className="text-[11px] font-semibold text-[#1D4ED8]">Unread</span>
                    )}
                  </div>
                  <p className="text-sm text-slate-600 mt-0.5 leading-relaxed">{n.message}</p>
                  <p className="text-xs font-mono text-slate-400 mt-1.5 tabular-nums">
                    {formatDateTime(n.createdAt)}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 shrink-0 self-end sm:self-center">
                {n.investigationId && (
                  <button
                    onClick={() => onOpenInvestigationById(n.investigationId!)}
                    className="text-xs font-semibold text-[#1D4ED8] hover:text-[#1E40AF] cursor-pointer whitespace-nowrap"
                  >
                    Open Report
                  </button>
                )}
                {!n.isRead && (
                  <button
                    onClick={() => onMarkRead(n.id)}
                    className="text-xs font-medium text-slate-600 hover:text-slate-900 cursor-pointer whitespace-nowrap"
                  >
                    Mark read
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

/* =========================================================================
   9. MY PROFILE
   ========================================================================= */

export function ProfileView({
  user,
  onUserUpdated
}: {
  user: UserProfile;
  onUserUpdated: (user: UserProfile) => void;
}) {
  const [fullName, setFullName] = useState(user.fullName);
  const [phone, setPhone] = useState(user.phone);
  const [saving, setSaving] = useState(false);
  const [profileMsg, setProfileMsg] = useState<string | null>(null);
  const [profileErr, setProfileErr] = useState<string | null>(null);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [pwMsg, setPwMsg] = useState<string | null>(null);
  const [pwErr, setPwErr] = useState<string | null>(null);
  const [pwSaving, setPwSaving] = useState(false);

  const saveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setProfileMsg(null);
    setProfileErr(null);
    try {
      const data = await apiFetch<{ user: UserProfile; message: string }>('/api/profile', {
        method: 'PUT',
        body: JSON.stringify({ fullName: fullName.trim(), phone: phone.trim() })
      });
      onUserUpdated(data.user);
      setProfileMsg(data.message);
    } catch (err) {
      setProfileErr(err instanceof Error ? err.message : 'Failed to update profile.');
    } finally {
      setSaving(false);
    }
  };

  const changePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwSaving(true);
    setPwMsg(null);
    setPwErr(null);
    try {
      const data = await apiFetch<{ message: string }>('/api/profile/change-password', {
        method: 'POST',
        body: JSON.stringify({ currentPassword, newPassword, confirmPassword })
      });
      setPwMsg(data.message);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
      setPwErr(err instanceof Error ? err.message : 'Failed to update password.');
    } finally {
      setPwSaving(false);
    }
  };

  const initials = user.fullName
    .split(' ')
    .map((p) => p[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-[#0B1220]">My Profile</h1>
        <p className="text-sm text-slate-600 mt-1">
          Manage your identity details, unique user ID reference, and account password.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-5">
          <div className="flex items-center gap-4">
            {user.avatarUrl ? (
              <img
                src={user.avatarUrl}
                alt={user.fullName}
                referrerPolicy="no-referrer"
                className="w-16 h-16 rounded-full object-cover border border-slate-200"
              />
            ) : (
              <div className="w-16 h-16 rounded-full bg-[#0B1220] text-white font-display font-bold text-xl flex items-center justify-center">
                {initials}
              </div>
            )}
            <div className="min-w-0">
              <h2 className="font-display text-lg font-bold text-[#0B1220] truncate">{user.fullName}</h2>
              <p className="text-sm text-slate-600 truncate">{user.email}</p>
              <p className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 mt-1">
                <UserCheck className="w-3.5 h-3.5" />
                <span>Verified Account</span>
              </p>
            </div>
          </div>

          <dl className="pt-4 border-t border-slate-100 space-y-3 text-sm">
            <div className="flex justify-between">
              <dt className="text-slate-500">Unique User ID</dt>
              <dd className="font-mono font-semibold text-slate-900 select-all">{user.id}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-500">Member Since</dt>
              <dd className="font-mono text-xs text-slate-900">{formatShortDate(user.createdAt)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-500">Gmail Status</dt>
              <dd className="text-xs font-medium text-slate-900">
                {user.gmailMode === 'demo' ? 'Simulated Connected' : 'Not Connected'}
              </dd>
            </div>
          </dl>
        </div>

        <div className="lg:col-span-7 space-y-6">
          <form onSubmit={saveProfile} className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <h2 className="font-display text-base font-semibold text-[#0B1220]">Personal Information</h2>
            {profileMsg && <p className="text-xs text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-2">{profileMsg}</p>}
            {profileErr && <p className="text-xs text-red-800 bg-red-50 border border-red-200 rounded-lg px-3 py-2">{profileErr}</p>}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1" htmlFor="prof-name">Full Name</label>
                <input
                  id="prof-name"
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1" htmlFor="prof-phone">Phone Number</label>
                <input
                  id="prof-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={saving}
              className="px-4 py-2 text-sm font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg cursor-pointer disabled:opacity-60"
            >
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </form>

          <form onSubmit={changePassword} className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <h2 className="font-display text-base font-semibold text-[#0B1220]">Change Password</h2>
            {pwMsg && <p className="text-xs text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-2">{pwMsg}</p>}
            {pwErr && <p className="text-xs text-red-800 bg-red-50 border border-red-200 rounded-lg px-3 py-2">{pwErr}</p>}
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1" htmlFor="cp-curr">Current Password</label>
              <input
                id="cp-curr"
                type="password"
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1" htmlFor="cp-new">New Password</label>
                <input
                  id="cp-new"
                  type="password"
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Min 8 chars, letters + digits"
                  className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1" htmlFor="cp-confirm">Confirm New Password</label>
                <input
                  id="cp-confirm"
                  type="password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={pwSaving}
              className="px-4 py-2 text-sm font-semibold text-white bg-[#0B1220] hover:bg-slate-800 rounded-lg cursor-pointer disabled:opacity-60"
            >
              {pwSaving ? 'Updating...' : 'Update Password'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

/* =========================================================================
   10. SETTINGS
   ========================================================================= */

export function SettingsView({
  user,
  onUserUpdated
}: {
  user: UserProfile;
  onUserUpdated: (user: UserProfile) => void;
}) {
  const [threshold, setThreshold] = useState(user.autoFlagThreshold);
  const [strictUrlScan, setStrictUrlScan] = useState(user.strictUrlScan);
  const [emailAlertsEnabled, setEmailAlertsEnabled] = useState(user.emailAlertsEnabled);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  const handleSave = async () => {
    setSaving(true);
    setMsg(null);
    try {
      const data = await apiFetch<{ user: UserProfile; message: string }>('/api/settings', {
        method: 'PUT',
        body: JSON.stringify({ autoFlagThreshold: threshold, strictUrlScan, emailAlertsEnabled })
      });
      onUserUpdated(data.user);
      setMsg(data.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="font-display text-2xl font-bold text-[#0B1220]">Settings</h1>
        <p className="text-sm text-slate-600 mt-1">
          Configure fraud sensitivity thresholds and personal privacy preferences.
        </p>
      </div>

      {msg && (
        <div className="px-4 py-3 rounded-lg bg-emerald-50 border border-emerald-200 text-sm text-emerald-800">
          {msg}
        </div>
      )}

      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-6">
        <div>
          <div className="flex items-center justify-between mb-2">
            <label htmlFor="risk-threshold" className="text-sm font-semibold text-[#0B1220]">
              High-Risk Alert Threshold
            </label>
            <span className="font-mono text-sm font-bold text-[#1D4ED8] tabular-nums">{threshold}/100</span>
          </div>
          <input
            id="risk-threshold"
            type="range"
            min={40}
            max={90}
            step={5}
            value={threshold}
            onChange={(e) => setThreshold(Number(e.target.value))}
            className="w-full accent-[#1D4ED8]"
          />
          <p className="text-xs text-slate-500 mt-1">
            Banking emails scoring at or above this threshold generate priority phishing alerts in your Notifications feed.
          </p>
        </div>

        <div className="pt-5 border-t border-slate-100 space-y-4">
          <label className="flex items-start justify-between gap-4 cursor-pointer">
            <div>
              <p className="text-sm font-semibold text-[#0B1220]">Strict URL &amp; Domain Forensics</p>
              <p className="text-xs text-slate-500 mt-0.5">
                Flag URL shorteners, unencrypted HTTP links, raw IP hosts, and lookalike banking domains.
              </p>
            </div>
            <input
              type="checkbox"
              checked={strictUrlScan}
              onChange={(e) => setStrictUrlScan(e.target.checked)}
              className="mt-1 w-4 h-4 accent-[#1D4ED8]"
            />
          </label>

          <label className="flex items-start justify-between gap-4 cursor-pointer">
            <div>
              <p className="text-sm font-semibold text-[#0B1220]">Phishing &amp; Transaction Alert Notifications</p>
              <p className="text-xs text-slate-500 mt-0.5">
                Record real-time alerts inside your workspace whenever a risky message or transaction is detected.
              </p>
            </div>
            <input
              type="checkbox"
              checked={emailAlertsEnabled}
              onChange={(e) => setEmailAlertsEnabled(e.target.checked)}
              className="mt-1 w-4 h-4 accent-[#1D4ED8]"
            />
          </label>
        </div>

        <div className="pt-4 border-t border-slate-100 flex justify-end">
          <button
            onClick={handleSave}
            disabled={saving}
            className="px-5 py-2 text-sm font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg cursor-pointer disabled:opacity-60"
          >
            {saving ? 'Saving...' : 'Save Preferences'}
          </button>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-6 flex items-start gap-3.5">
        <div className="w-9 h-9 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center shrink-0">
          <Lock className="w-4 h-4" />
        </div>
        <div className="text-xs text-slate-600 leading-relaxed space-y-1">
          <p className="font-semibold text-slate-900 flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
            Account Data Isolation Summary
          </p>
          <p>
            All investigations, uploaded EML messages, transaction flags, and notifications are scoped strictly to your unique user ID ({user.id}). Passwords are stored as salted scrypt hashes, and session tokens stay strictly in memory.
          </p>
        </div>
      </div>
    </div>
  );
}
