import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import type {
  ClientApprovalDecision,
  ClientScopeSnapshot,
} from '../types/scope.js';

export interface StoredApprovalRecord {
  shareId: string;
  tokenHash: string;
  ownerSecretHash: string;
  snapshot: ClientScopeSnapshot;
  createdAt: string;
  expiresAt: string;
  revoked: boolean;
  revokedAt?: string;
  decision: ClientApprovalDecision;
  clientName?: string;
  clientComment?: string;
  respondedAt?: string;
  approvedVersion?: number;
  latestScopeVersion: number;
}

export interface CreateApprovalResult {
  shareId: string;
  rawToken: string;
  ownerSecret: string;
  createdAt: string;
  expiresAt: string;
  scopeVersion: number;
}

export interface PublicApprovalView {
  shareId: string;
  snapshot: ClientScopeSnapshot;
  createdAt: string;
  expiresAt: string;
  revoked: boolean;
  expired: boolean;
  outdated: boolean;
  decision: ClientApprovalDecision;
  clientName?: string;
  clientComment?: string;
  respondedAt?: string;
  approvedVersion?: number;
  latestScopeVersion: number;
}

function hashSecret(secret: string): string {
  return crypto.createHash('sha256').update(secret).digest('hex');
}

export class ApprovalStore {
  private readonly filePath: string;
  private records: Map<string, StoredApprovalRecord> = new Map();

  constructor(filePath?: string) {
    this.filePath =
      filePath ??
      process.env.APPROVAL_STORE_PATH ??
      path.resolve(process.cwd(), 'data', 'approvals.json');
    this.loadFromDisk();
  }

  private loadFromDisk(): void {
    try {
      if (!fs.existsSync(this.filePath)) return;
      const raw = fs.readFileSync(this.filePath, 'utf8');
      const parsed = JSON.parse(raw) as StoredApprovalRecord[];
      if (Array.isArray(parsed)) {
        for (const rec of parsed) {
          this.records.set(rec.shareId, rec);
        }
      }
    } catch {
      // Start clean if file cannot be read
    }
  }

  private saveToDisk(): void {
    try {
      const dir = path.dirname(this.filePath);
      fs.mkdirSync(dir, { recursive: true });
      const data = JSON.stringify(Array.from(this.records.values()), null, 2);
      const tmpPath = `${this.filePath}.tmp`;
      fs.writeFileSync(tmpPath, data, 'utf8');
      fs.renameSync(tmpPath, this.filePath);
    } catch {
      // Keep in-memory state if disk write fails in restricted environment
    }
  }

  createApprovalLink(
    snapshot: ClientScopeSnapshot,
    expiresInDays = 7
  ): CreateApprovalResult {
    const shareId = `apr_${crypto.randomBytes(6).toString('hex')}`;
    const rawToken = crypto.randomBytes(32).toString('base64url');
    const ownerSecret = crypto.randomBytes(24).toString('base64url');

    const now = new Date();
    const clampedDays = Math.min(Math.max(expiresInDays, 1), 30);
    const expiresAt = new Date(
      now.getTime() + clampedDays * 24 * 60 * 60 * 1000
    ).toISOString();

    const record: StoredApprovalRecord = {
      shareId,
      tokenHash: hashSecret(rawToken),
      ownerSecretHash: hashSecret(ownerSecret),
      snapshot,
      createdAt: now.toISOString(),
      expiresAt,
      revoked: false,
      decision: 'PENDING',
      latestScopeVersion: snapshot.scopeVersion,
    };

    this.records.set(shareId, record);
    this.saveToDisk();

    return {
      shareId,
      rawToken,
      ownerSecret,
      createdAt: record.createdAt,
      expiresAt: record.expiresAt,
      scopeVersion: snapshot.scopeVersion,
    };
  }

  private findByToken(rawToken: string): StoredApprovalRecord | undefined {
    const targetHash = hashSecret(rawToken);
    for (const rec of this.records.values()) {
      const a = Buffer.from(rec.tokenHash, 'hex');
      const b = Buffer.from(targetHash, 'hex');
      if (a.length === b.length && crypto.timingSafeEqual(a, b)) {
        return rec;
      }
    }
    return undefined;
  }

  private toPublicView(rec: StoredApprovalRecord): PublicApprovalView {
    const expired = Date.now() > new Date(rec.expiresAt).getTime();
    const outdated =
      rec.decision === 'APPROVED' &&
      typeof rec.approvedVersion === 'number' &&
      rec.latestScopeVersion > rec.approvedVersion;

    return {
      shareId: rec.shareId,
      snapshot: rec.snapshot,
      createdAt: rec.createdAt,
      expiresAt: rec.expiresAt,
      revoked: rec.revoked,
      expired,
      outdated,
      decision: rec.decision,
      clientName: rec.clientName,
      clientComment: rec.clientComment,
      respondedAt: rec.respondedAt,
      approvedVersion: rec.approvedVersion,
      latestScopeVersion: rec.latestScopeVersion,
    };
  }

  getByToken(rawToken: string): PublicApprovalView | null {
    const rec = this.findByToken(rawToken);
    if (!rec) return null;
    return this.toPublicView(rec);
  }

  getStatusForDeveloper(
    shareId: string,
    ownerSecret?: string
  ): PublicApprovalView | null {
    const rec = this.records.get(shareId);
    if (!rec) return null;
    if (ownerSecret) {
      const a = Buffer.from(rec.ownerSecretHash, 'hex');
      const b = Buffer.from(hashSecret(ownerSecret), 'hex');
      if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
        return null;
      }
    }
    return this.toPublicView(rec);
  }

  submitDecision(
    rawToken: string,
    payload: {
      decision: 'APPROVED' | 'CHANGES_REQUESTED';
      clientName: string;
      clientComment?: string;
    }
  ):
    | { ok: true; view: PublicApprovalView }
    | { ok: false; code: 404 | 410 | 409; error: string } {
    const rec = this.findByToken(rawToken);
    if (!rec) {
      return { ok: false, code: 404, error: 'Invalid or unknown approval link.' };
    }
    if (rec.revoked) {
      return {
        ok: false,
        code: 410,
        error: 'This approval link has been revoked by the developer.',
      };
    }
    if (Date.now() > new Date(rec.expiresAt).getTime()) {
      return {
        ok: false,
        code: 410,
        error: 'This approval link has expired. Please request a fresh link.',
      };
    }
    if (rec.decision !== 'PENDING') {
      return {
        ok: false,
        code: 409,
        error: `A response (${rec.decision}) has already been recorded for this scope link.`,
      };
    }

    rec.decision = payload.decision;
    rec.clientName = payload.clientName.trim();
    rec.clientComment = payload.clientComment?.trim() || undefined;
    rec.respondedAt = new Date().toISOString();
    if (payload.decision === 'APPROVED') {
      rec.approvedVersion = rec.snapshot.scopeVersion;
    }

    this.saveToDisk();
    return { ok: true, view: this.toPublicView(rec) };
  }

  revokeLink(
    shareId: string,
    ownerSecret?: string
  ): { ok: true; view: PublicApprovalView } | { ok: false; code: 403 | 404; error: string } {
    const rec = this.records.get(shareId);
    if (!rec) {
      return { ok: false, code: 404, error: 'Approval link not found.' };
    }
    if (ownerSecret) {
      const a = Buffer.from(rec.ownerSecretHash, 'hex');
      const b = Buffer.from(hashSecret(ownerSecret), 'hex');
      if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
        return { ok: false, code: 403, error: 'Unauthorized to revoke this link.' };
      }
    }
    rec.revoked = true;
    rec.revokedAt = new Date().toISOString();
    this.saveToDisk();
    return { ok: true, view: this.toPublicView(rec) };
  }

  markScopeUpdated(
    shareId: string,
    newScopeVersion: number
  ): PublicApprovalView | null {
    const rec = this.records.get(shareId);
    if (!rec) return null;
    if (newScopeVersion > rec.latestScopeVersion) {
      rec.latestScopeVersion = newScopeVersion;
      this.saveToDisk();
    }
    return this.toPublicView(rec);
  }
}
