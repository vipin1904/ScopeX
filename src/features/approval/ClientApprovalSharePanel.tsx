import { useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  Link2,
  Loader2,
  RefreshCw,
  ShieldOff,
} from 'lucide-react';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import {
  createClientApprovalLinkAPI,
  fetchDeveloperApprovalStatusAPI,
  revokeClientApprovalLinkAPI,
} from '../../services/api';
import type { ClientApprovalLinkInfo, ScopeDraft } from '../../types/scope';
import { copyToClipboard } from '../../utils/clipboard';

interface ClientApprovalSharePanelProps {
  draft: ScopeDraft;
  onUpdateApproval: (info: ClientApprovalLinkInfo | undefined) => void;
  onUpdateMeta: (patch: {
    clientName?: string;
    developerName?: string;
    assumptions?: string[];
    exclusions?: string[];
  }) => void;
}

export function ClientApprovalSharePanel({
  draft,
  onUpdateApproval,
  onUpdateMeta,
}: ClientApprovalSharePanelProps) {
  const [expiresInDays, setExpiresInDays] = useState(7);
  const [isCreating, setIsCreating] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isRevoking, setIsRevoking] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [confirmRevokeOpen, setConfirmRevokeOpen] = useState(false);

  const approval = draft.clientApproval;
  const currentVersion = draft.scopeVersion ?? 1;
  const isOutdated =
    approval?.decision === 'APPROVED' &&
    typeof approval.approvedVersion === 'number' &&
    currentVersion > approval.approvedVersion;

  const handleCreateLink = async () => {
    setIsCreating(true);
    setError(null);
    try {
      const created = await createClientApprovalLinkAPI(draft, expiresInDays);
      onUpdateApproval({
        shareId: created.shareId,
        shareUrl: created.shareUrl,
        scopeVersion: created.scopeVersion,
        createdAt: created.createdAt,
        expiresAt: created.expiresAt,
        revoked: false,
        decision: 'PENDING',
      });
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to generate approval link.'
      );
    } finally {
      setIsCreating(false);
    }
  };

  const handleRefresh = async () => {
    if (!approval) return;
    setIsRefreshing(true);
    setError(null);
    try {
      const view = await fetchDeveloperApprovalStatusAPI(approval.shareId);
      onUpdateApproval({
        ...approval,
        revoked: view.revoked,
        decision: view.decision,
        clientName: view.clientName,
        clientComment: view.clientComment,
        respondedAt: view.respondedAt,
        approvedVersion: view.approvedVersion,
      });
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to refresh approval status.'
      );
    } finally {
      setIsRefreshing(false);
    }
  };

  const handleRevokeConfirmed = async () => {
    if (!approval) return;
    setConfirmRevokeOpen(false);
    setIsRevoking(true);
    setError(null);
    try {
      const view = await revokeClientApprovalLinkAPI(approval.shareId);
      onUpdateApproval({
        ...approval,
        revoked: view.revoked,
      });
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to revoke approval link.'
      );
    } finally {
      setIsRevoking(false);
    }
  };

  const handleCopy = async () => {
    if (!approval?.shareUrl) return;
    const ok = await copyToClipboard(approval.shareUrl);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-base font-semibold text-slate-900">
          Client Approval Portal
        </h2>
        <p className="text-xs text-slate-600">
          Generate a private, expiring link so your client can review the scope and submit their approval without creating an account. Only hashed tokens are stored on the server.
        </p>
      </div>

      {/* Optional client/developer details & assumptions/exclusions for PDF & portal */}
      <div className="grid gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-700">
            Client Name / Company (optional)
          </label>
          <input
            type="text"
            value={draft.clientName ?? ''}
            onChange={(e) => onUpdateMeta({ clientName: e.target.value })}
            placeholder="e.g. Acme Retail"
            className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-700">
            Developer / Team Name (optional)
          </label>
          <input
            type="text"
            value={draft.developerName ?? ''}
            onChange={(e) => onUpdateMeta({ developerName: e.target.value })}
            placeholder="e.g. Vipin Singh Panwar"
            className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
          />
        </div>
      </div>

      {/* Outdated approval warning */}
      {isOutdated && (
        <div className="flex items-start gap-2.5 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-xs text-amber-900">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
          <div>
            <strong>Previous client approval is outdated:</strong> The client approved Scope Version{' '}
            <strong>v{approval?.approvedVersion}</strong>, but your current scope is{' '}
            <strong>v{currentVersion}</strong>. Generate a new approval link to request fresh client sign-off.
          </div>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-800"
        >
          {error}
        </div>
      )}

      {/* Share Link Generator */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Link2 className="h-4 w-4 text-indigo-600" />
            <span className="text-sm font-semibold text-slate-900">
              Scope Version v{currentVersion}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <label className="text-xs text-slate-600">
              Expires in:
              <select
                value={expiresInDays}
                onChange={(e) => setExpiresInDays(Number(e.target.value))}
                className="ml-1.5 rounded-lg border border-slate-300 bg-white px-2 py-1 text-xs"
              >
                <option value={3}>3 days</option>
                <option value={7}>7 days</option>
                <option value={14}>14 days</option>
                <option value={30}>30 days</option>
              </select>
            </label>

            <button
              type="button"
              onClick={handleCreateLink}
              disabled={isCreating}
              className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
            >
              {isCreating ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  Creating Link...
                </>
              ) : (
                <>
                  <Link2 className="h-3.5 w-3.5" />
                  {approval ? 'Generate New Approval Link' : 'Share for Client Approval'}
                </>
              )}
            </button>
          </div>
        </div>

        {approval && (
          <div className="space-y-3 border-t border-slate-100 pt-4">
            <div className="flex flex-wrap items-center gap-2">
              <input
                type="text"
                readOnly
                aria-label="Client approval URL"
                value={approval.shareUrl}
                className="min-w-[240px] flex-1 rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 font-mono text-xs text-slate-800"
              />
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-600" />
                    Copied!
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    Copy Link
                  </>
                )}
              </button>
              <a
                href={approval.shareUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                Open
              </a>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-slate-50 px-3.5 py-2.5 text-xs">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-semibold text-slate-700">Status:</span>
                  {approval.revoked ? (
                    <span className="rounded-full bg-rose-100 px-2.5 py-0.5 font-semibold text-rose-700">
                      REVOKED
                    </span>
                  ) : approval.decision === 'APPROVED' ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 font-semibold text-emerald-800">
                      <CheckCircle2 className="h-3 w-3" />
                      APPROVED {isOutdated ? '(OUTDATED)' : `(v${approval.approvedVersion})`}
                    </span>
                  ) : approval.decision === 'CHANGES_REQUESTED' ? (
                    <span className="rounded-full bg-amber-100 px-2.5 py-0.5 font-semibold text-amber-800">
                      CHANGES REQUESTED
                    </span>
                  ) : (
                    <span className="rounded-full bg-slate-200 px-2.5 py-0.5 font-semibold text-slate-700">
                      PENDING CLIENT RESPONSE
                    </span>
                  )}
                  <span className="text-slate-500">
                    Expires: {new Date(approval.expiresAt).toLocaleDateString()}
                  </span>
                </div>

                {approval.clientName && (
                  <p className="text-slate-700">
                    <strong>Client:</strong> {approval.clientName}
                    {approval.respondedAt &&
                      ` • Responded ${new Date(approval.respondedAt).toLocaleString()}`}
                  </p>
                )}
                {approval.clientComment && (
                  <p className="text-slate-700">
                    <strong>Client Comment:</strong> "{approval.clientComment}"
                  </p>
                )}
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleRefresh}
                  disabled={isRefreshing}
                  className="inline-flex items-center gap-1 rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100"
                >
                  <RefreshCw
                    className={`h-3.5 w-3.5 ${isRefreshing ? 'animate-spin' : ''}`}
                  />
                  Refresh Status
                </button>

                {!approval.revoked && (
                  <button
                    type="button"
                    onClick={() => setConfirmRevokeOpen(true)}
                    disabled={isRevoking}
                    className="inline-flex items-center gap-1 rounded-md border border-rose-200 bg-white px-2.5 py-1.5 text-xs font-medium text-rose-700 hover:bg-rose-50"
                  >
                    <ShieldOff className="h-3.5 w-3.5" />
                    Revoke Link
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      <ConfirmDialog
        open={confirmRevokeOpen}
        title="Revoke client approval link?"
        description="The client will no longer be able to submit a decision using this link."
        confirmLabel="Revoke Link"
        onCancel={() => setConfirmRevokeOpen(false)}
        onConfirm={() => {
          void handleRevokeConfirmed();
        }}
      />
    </div>
  );
}
