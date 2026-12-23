import { useState } from 'react';
import {
  AlertTriangle,
  Ban,
  CheckCircle2,
  Flag,
  Link2,
  ShieldCheck,
  Sparkles,
  Trash2,
  X
} from 'lucide-react';
import { apiFetch, formatDateTime } from '../api';
import { Investigation } from '../types';
import { VerdictLabel } from './VerdictBadge';

interface InvestigationReportProps {
  investigation: Investigation;
  onClose?: () => void;
  onStatusUpdated: (updated: Investigation) => void;
  onDeleted?: (id: string) => void;
  geminiConfigured?: boolean;
}

export function InvestigationReport({
  investigation,
  onClose,
  onStatusUpdated,
  onDeleted,
  geminiConfigured = false
}: InvestigationReportProps) {
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [deepLoading, setDeepLoading] = useState(false);
  const [deepError, setDeepError] = useState<string | null>(null);
  const [deepResult, setDeepResult] = useState<{
    executiveSummary: string;
    socialEngineeringTactics: string[];
    immediateActions: string[];
  } | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const handleStatusChange = async (status: string) => {
    setUpdatingStatus(true);
    try {
      const data = await apiFetch<{ investigation: Investigation }>(
        `/api/transactions/${investigation.id}/status`,
        {
          method: 'PATCH',
          body: JSON.stringify({ status })
        }
      );
      onStatusUpdated(data.investigation);
    } finally {
      setUpdatingStatus(false);
    }
  };

  const handleDeepReview = async () => {
    setDeepLoading(true);
    setDeepError(null);
    try {
      const data = await apiFetch<{
        deepAnalysis: {
          executiveSummary: string;
          socialEngineeringTactics: string[];
          immediateActions: string[];
        };
      }>('/api/investigate/deep-analysis', {
        method: 'POST',
        body: JSON.stringify({ investigationId: investigation.id })
      });
      setDeepResult(data.deepAnalysis);
    } catch (err) {
      setDeepError(err instanceof Error ? err.message : 'Extended AI review unavailable.');
    } finally {
      setDeepLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!onDeleted) return;
    await apiFetch(`/api/history/${investigation.id}`, { method: 'DELETE' });
    onDeleted(investigation.id);
  };

  const scoreAccent =
    investigation.riskScore >= 65
      ? 'text-red-700'
      : investigation.riskScore >= 38
        ? 'text-amber-700'
        : 'text-emerald-700';

  const barAccent =
    investigation.riskScore >= 65
      ? 'bg-red-600'
      : investigation.riskScore >= 38
        ? 'bg-amber-500'
        : 'bg-emerald-600';

  return (
    <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
      {/* Header */}
      <div className="p-6 border-b border-slate-200 flex flex-col sm:flex-row sm:items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 mb-2">
            <span className="font-mono">{investigation.id}</span>
            <span aria-hidden="true">·</span>
            <span>{investigation.bankingCategory}</span>
            <span aria-hidden="true">·</span>
            <span>{formatDateTime(investigation.receivedDate)}</span>
            <span aria-hidden="true">·</span>
            <span>Source: {investigation.source.replace('_', ' ')}</span>
          </div>
          <h3 className="font-display text-lg font-bold text-[#0B1220] break-words">
            {investigation.subject}
          </h3>
          <p className="text-sm text-slate-600 mt-1">
            From: <span className="font-medium text-slate-900">{investigation.senderName}</span>{' '}
            <span className="font-mono text-xs text-slate-500">&lt;{investigation.senderEmail}&gt;</span>
          </p>
        </div>

        <div className="flex items-start gap-4 shrink-0">
          <div className="text-right">
            <VerdictLabel verdict={investigation.verdict} />
            <div className="flex items-baseline justify-end gap-1 mt-1">
              <span className={`font-mono text-3xl font-bold tabular-nums ${scoreAccent}`}>
                {investigation.riskScore}
              </span>
              <span className="font-mono text-xs text-slate-400">/100 risk</span>
            </div>
            <p className="text-xs text-slate-500 tabular-nums">
              Confidence: {investigation.confidence}%
            </p>
          </div>
          {onClose && (
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
              aria-label="Close report"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>
      </div>

      {/* ML Ensemble Breakdown */}
      <div className="p-6 border-b border-slate-200 bg-[#F6F8FB]/60">
        <div className="flex items-center justify-between mb-4">
          <h4 className="font-display text-sm font-semibold text-[#0B1220]">
            ML Ensemble Model Breakdown
          </h4>
          {geminiConfigured && (
            <button
              onClick={handleDeepReview}
              disabled={deepLoading}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#1D4ED8] bg-white border border-blue-200 hover:bg-blue-50 rounded-lg cursor-pointer disabled:opacity-60"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>{deepLoading ? 'Analyzing...' : 'Extended AI Review'}</span>
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {[
            { label: 'Multinomial Naive Bayes (25%)', value: investigation.mlBreakdown.naiveBayesScore },
            { label: 'Logistic Regression L2 (35%)', value: investigation.mlBreakdown.logisticRegressionScore },
            { label: 'Domain & URL Heuristics (40%)', value: investigation.mlBreakdown.heuristicScore }
          ].map((m) => (
            <div key={m.label}>
              <div className="flex items-center justify-between text-xs mb-1.5">
                <span className="text-slate-600">{m.label}</span>
                <span className="font-mono font-semibold text-slate-900 tabular-nums">{m.value}/100</span>
              </div>
              <div className="h-2 bg-slate-200 rounded-full overflow-hidden">
                <div
                  className={`h-full ${m.value >= 65 ? 'bg-red-600' : m.value >= 38 ? 'bg-amber-500' : 'bg-emerald-600'}`}
                  style={{ width: `${Math.max(4, Math.min(100, m.value))}%` }}
                />
              </div>
            </div>
          ))}
        </div>

        <div className="mt-5 h-1.5 bg-slate-200 rounded-full overflow-hidden">
          <div className={`h-full ${barAccent}`} style={{ width: `${investigation.riskScore}%` }} />
        </div>

        {deepError && (
          <p className="mt-4 text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
            {deepError}
          </p>
        )}
        {deepResult && (
          <div className="mt-4 p-4 rounded-lg bg-white border border-blue-200 space-y-2.5">
            <p className="text-xs font-semibold text-[#1D4ED8]">Extended AI Forensic Summary</p>
            <p className="text-sm text-slate-700 leading-relaxed">{deepResult.executiveSummary}</p>
            {deepResult.socialEngineeringTactics.length > 0 && (
              <div className="text-xs text-slate-600">
                <strong className="text-slate-800">Tactics noticed: </strong>
                {deepResult.socialEngineeringTactics.join(' · ')}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Red Flags & Positive Signals */}
      <div className="p-6 grid grid-cols-1 lg:grid-cols-2 gap-6 border-b border-slate-200">
        <div>
          <h4 className="font-display text-sm font-semibold text-[#0B1220] mb-3">
            Risk Indicators ({investigation.redFlags.length})
          </h4>
          {investigation.redFlags.length === 0 ? (
            <p className="text-sm text-slate-500">No high-risk phishing indicators were detected.</p>
          ) : (
            <ul className="space-y-2.5">
              {investigation.redFlags.map((flag, i) => (
                <li key={i} className="flex items-start gap-2.5 text-sm text-slate-700">
                  <AlertTriangle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                  <span>{flag}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div>
          <h4 className="font-display text-sm font-semibold text-[#0B1220] mb-3">
            Authenticity Signals ({investigation.positiveSignals.length})
          </h4>
          {investigation.positiveSignals.length === 0 ? (
            <p className="text-sm text-slate-500">No strong authenticity markers verified.</p>
          ) : (
            <ul className="space-y-2.5">
              {investigation.positiveSignals.map((sig, i) => (
                <li key={i} className="flex items-start gap-2.5 text-sm text-slate-700">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>{sig}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Extracted Metadata & URL Forensics (Inert safe display!) */}
      <div className="p-6 grid grid-cols-1 lg:grid-cols-2 gap-6 border-b border-slate-200">
        <div className="space-y-4">
          <h4 className="font-display text-sm font-semibold text-[#0B1220]">
            Extracted Email Entities
          </h4>
          <dl className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
            <div>
              <dt className="text-xs text-slate-500">Sender Domain</dt>
              <dd className="font-mono text-xs text-slate-900 mt-0.5 break-all">{investigation.senderDomain}</dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Banking Classification</dt>
              <dd className="text-xs font-medium text-slate-900 mt-0.5">{investigation.bankingCategory}</dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Amounts Found</dt>
              <dd className="font-mono text-xs text-slate-900 mt-0.5 tabular-nums">
                {investigation.extractedAmounts.length > 0 ? investigation.extractedAmounts.join(', ') : 'None'}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Reference IDs</dt>
              <dd className="font-mono text-xs text-slate-900 mt-0.5 break-all">
                {investigation.extractedRefIds.length > 0 ? investigation.extractedRefIds.join(', ') : 'None'}
              </dd>
            </div>
          </dl>

          {investigation.topFeatures.length > 0 && (
            <div className="pt-3 border-t border-slate-100">
              <p className="text-xs font-medium text-slate-500 mb-2">
                Top Influential ML Tokens
              </p>
              <div className="flex flex-wrap gap-x-3 gap-y-1.5 text-xs font-mono">
                {investigation.topFeatures.map((f, i) => (
                  <span
                    key={i}
                    className={f.direction === 'fraud' ? 'text-red-700' : 'text-emerald-700'}
                  >
                    {f.direction === 'fraud' ? '+' : '−'}
                    {f.token} ({f.weight.toFixed(2)})
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        <div>
          <h4 className="font-display text-sm font-semibold text-[#0B1220] mb-3 flex items-center gap-1.5">
            <Link2 className="w-4 h-4 text-slate-500" />
            <span>Embedded URLs (Defanged Safe View)</span>
          </h4>
          {investigation.extractedUrls.length === 0 ? (
            <p className="text-sm text-slate-500">No embedded URLs found in this message.</p>
          ) : (
            <div className="space-y-3">
              {investigation.extractedUrls.map((u, idx) => (
                <div
                  key={idx}
                  className="p-3 rounded-lg bg-[#F6F8FB] border border-slate-200 text-xs"
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="font-mono font-medium text-slate-900 break-all">
                      {u.url.replace(/^https?:\/\//i, (m) => m.replace('://', '[://]'))}
                    </span>
                    <span className={`font-semibold whitespace-nowrap ${u.suspicious ? 'text-red-700' : 'text-emerald-700'}`}>
                      {u.suspicious ? 'Suspicious' : 'Clean domain'}
                    </span>
                  </div>
                  {u.reasons.length > 0 && (
                    <p className="text-slate-600 mt-1">{u.reasons.join(' · ')}</p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Transaction Security Panel & Actions */}
      <div className="p-6 border-b border-slate-200">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <h4 className="font-display text-sm font-semibold text-[#0B1220]">
              Transaction Security Assessment
            </h4>
            <p className="text-xs text-slate-500 mt-0.5">
              Risk level: <strong className="text-slate-800">{investigation.transactionDetails.riskLevel}</strong> · Score:{' '}
              <span className="font-mono tabular-nums">{investigation.transactionDetails.riskScore}/100</span> · Status:{' '}
              <strong className="text-slate-800">{investigation.transactionStatus}</strong>
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => handleStatusChange('Verified Safe')}
              disabled={updatingStatus}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-emerald-800 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-lg cursor-pointer"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Mark Safe</span>
            </button>
            <button
              onClick={() => handleStatusChange('Blocked')}
              disabled={updatingStatus}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-red-800 bg-red-50 hover:bg-red-100 border border-red-200 rounded-lg cursor-pointer"
            >
              <Ban className="w-3.5 h-3.5" />
              <span>Block Transaction</span>
            </button>
            <button
              onClick={() => handleStatusChange('Reported Phishing')}
              disabled={updatingStatus}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-800 bg-slate-100 hover:bg-slate-200 border border-slate-300 rounded-lg cursor-pointer"
            >
              <Flag className="w-3.5 h-3.5" />
              <span>Report Phishing</span>
            </button>
          </div>
        </div>

        <ul className="space-y-1.5 text-sm text-slate-700">
          {investigation.recommendations.map((rec, i) => (
            <li key={i} className="flex items-start gap-2">
              <span className="text-[#1D4ED8] font-bold">·</span>
              <span>{rec}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Safe Plain-Text Body Viewer & Delete Action */}
      <div className="p-6 bg-[#F6F8FB]/50">
        <div className="flex items-center justify-between mb-2">
          <h4 className="font-display text-xs font-semibold text-slate-600">
            Plain-Text Email Content (HTML Disabled for Safety)
          </h4>
          {onDeleted && (
            <div>
              {!confirmDelete ? (
                <button
                  onClick={() => setConfirmDelete(true)}
                  className="inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-red-700 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Delete record</span>
                </button>
              ) : (
                <div className="flex items-center gap-2 text-xs">
                  <span className="text-red-700 font-medium">Delete permanently?</span>
                  <button
                    onClick={handleDelete}
                    className="px-2.5 py-1 bg-red-600 text-white rounded hover:bg-red-700 cursor-pointer"
                  >
                    Confirm
                  </button>
                  <button
                    onClick={() => setConfirmDelete(false)}
                    className="px-2.5 py-1 bg-white border border-slate-300 rounded hover:bg-slate-50 cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
        <pre className="whitespace-pre-wrap break-words font-mono text-xs text-slate-700 bg-white border border-slate-200 rounded-lg p-4 max-h-60 overflow-y-auto leading-relaxed">
          {investigation.body}
        </pre>
      </div>
    </div>
  );
}
