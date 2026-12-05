import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  HelpCircle,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  XCircle,
} from 'lucide-react';
import type {
  ApprovalStatus,
  EvidenceVerification,
  RequirementStatus,
} from '../types/scope';

const STATUS_STYLES: Record<
  RequirementStatus,
  { bg: string; text: string; border: string; label: string }
> = {
  STATED: {
    bg: 'bg-emerald-50',
    text: 'text-emerald-700',
    border: 'border-emerald-200',
    label: 'STATED',
  },
  UNCLEAR: {
    bg: 'bg-amber-50',
    text: 'text-amber-800',
    border: 'border-amber-200',
    label: 'UNCLEAR',
  },
  MISSING: {
    bg: 'bg-rose-50',
    text: 'text-rose-700',
    border: 'border-rose-200',
    label: 'MISSING',
  },
  SUGGESTED: {
    bg: 'bg-indigo-50',
    text: 'text-indigo-700',
    border: 'border-indigo-200',
    label: 'SUGGESTED',
  },
};

export function RequirementStatusBadge({ status }: { status: RequirementStatus }) {
  const style = STATUS_STYLES[status];
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${style.bg} ${style.text} ${style.border}`}
    >
      {status === 'STATED' && <CheckCircle2 className="h-3 w-3" />}
      {status === 'UNCLEAR' && <HelpCircle className="h-3 w-3" />}
      {status === 'MISSING' && <AlertTriangle className="h-3 w-3" />}
      {status === 'SUGGESTED' && <Sparkles className="h-3 w-3" />}
      {style.label}
    </span>
  );
}

export function ApprovalStatusBadge({ status }: { status: ApprovalStatus }) {
  if (status === 'APPROVED') {
    return (
      <span className="inline-flex items-center gap-1 rounded-full border border-emerald-300 bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
        <CheckCircle2 className="h-3 w-3" />
        APPROVED
      </span>
    );
  }
  if (status === 'REJECTED') {
    return (
      <span className="inline-flex items-center gap-1 rounded-full border border-slate-300 bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-600 line-through">
        <XCircle className="h-3 w-3" />
        REJECTED
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-xs font-medium text-slate-600">
      <Clock className="h-3 w-3" />
      Pending Approval
    </span>
  );
}

export function EvidenceBadge({ evidence }: { evidence: EvidenceVerification }) {
  if (evidence.verified) {
    return (
      <span
        title={
          evidence.matchType === 'exact'
            ? 'Exact substring verified in original client request'
            : 'Verified in original client request (whitespace normalized)'
        }
        className="inline-flex items-center gap-1 rounded-md border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-700"
      >
        <ShieldCheck className="h-3.5 w-3.5" />
        Verified Quote
      </span>
    );
  }

  return (
    <span
      title={evidence.reason ?? 'No matching quotation found in original request'}
      className="inline-flex items-center gap-1 rounded-md border border-rose-200 bg-rose-50 px-2 py-0.5 text-xs font-medium text-rose-700"
    >
      <ShieldAlert className="h-3.5 w-3.5" />
      Unsupported
    </span>
  );
}
