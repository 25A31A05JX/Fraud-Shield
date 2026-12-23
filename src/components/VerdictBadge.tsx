import { AlertTriangle, CheckCircle2, ShieldAlert } from 'lucide-react';
import { Verdict } from '../types';

export function VerdictLabel({ verdict, compact = false }: { verdict: Verdict; compact?: boolean }) {
  if (verdict === 'High-Risk Phishing') {
    return (
      <span className={`inline-flex items-center gap-1.5 font-medium text-red-700 whitespace-nowrap ${compact ? 'text-xs' : 'text-sm'}`}>
        <ShieldAlert className={compact ? 'w-3.5 h-3.5 shrink-0' : 'w-4 h-4 shrink-0'} />
        <span>High-Risk Phishing</span>
      </span>
    );
  }
  if (verdict === 'Suspicious') {
    return (
      <span className={`inline-flex items-center gap-1.5 font-medium text-amber-700 whitespace-nowrap ${compact ? 'text-xs' : 'text-sm'}`}>
        <AlertTriangle className={compact ? 'w-3.5 h-3.5 shrink-0' : 'w-4 h-4 shrink-0'} />
        <span>Suspicious</span>
      </span>
    );
  }
  return (
    <span className={`inline-flex items-center gap-1.5 font-medium text-emerald-700 whitespace-nowrap ${compact ? 'text-xs' : 'text-sm'}`}>
      <CheckCircle2 className={compact ? 'w-3.5 h-3.5 shrink-0' : 'w-4 h-4 shrink-0'} />
      <span>Genuine</span>
    </span>
  );
}

export function RiskScoreMeter({ score }: { score: number }) {
  const color =
    score >= 65 ? 'bg-red-600' : score >= 38 ? 'bg-amber-500' : 'bg-emerald-600';
  return (
    <div className="flex items-center gap-2.5 min-w-[96px]">
      <div className="flex-1 h-1.5 bg-slate-200 rounded-full overflow-hidden">
        <div
          className={`h-full ${color} transition-all duration-300`}
          style={{ width: `${Math.max(4, Math.min(100, score))}%` }}
        />
      </div>
      <span className="font-mono text-xs font-medium text-slate-900 tabular-nums w-7 text-right">
        {score}
      </span>
    </div>
  );
}
