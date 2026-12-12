import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import request from 'supertest';
import { afterEach, describe, expect, it } from 'vitest';
import { createApp } from '../app.js';
import { ApprovalStore } from '../services/approvalStore.js';
import { generateDefinitionOfDone } from '../services/dodGenerator.js';
import { analyzeRequirementChange } from '../services/impactAnalyzer.js';
import type { RequirementItem } from '../types/scope.js';

const tempFiles: string[] = [];

function makeTempStorePath(): string {
  const p = path.join(
    os.tmpdir(),
    `scopex-test-approvals-${Date.now()}-${Math.random().toString(36).slice(2)}.json`
  );
  tempFiles.push(p);
  return p;
}

afterEach(() => {
  for (const f of tempFiles.splice(0)) {
    try {
      if (fs.existsSync(f)) fs.unlinkSync(f);
    } catch {
      // ignore cleanup errors
    }
  }
});

describe('Round 3 — Change-Impact Analysis', () => {
  const baseReq: RequirementItem = {
    id: 'req_pay',
    title: 'Online payment',
    exactQuote: 'online payment',
    interpretation: 'The website must support online payments.',
    status: 'STATED',
    approvalStatus: 'APPROVED',
    humanEdited: false,
    evidence: { verified: true, matchType: 'exact' },
    category: 'Payments',
  };

  it('detects direct and possible impacts when an approved payment requirement adds refunds and subscriptions', () => {
    const updated: RequirementItem = {
      ...baseReq,
      interpretation:
        'The website must support online payments, refunds and recurring subscriptions.',
      humanEdited: true,
    };

    const record = analyzeRequirementChange({
      previous: baseReq,
      updated,
      allRequirements: [baseReq],
      deliverables: [
        {
          id: 'del_1',
          title: 'Payment integration',
          label: 'Supported by client request',
          completed: false,
          relatedRequirementId: 'req_pay',
        },
      ],
      missingDecisions: [],
      definitionOfDone: [
        {
          id: 'dod_1',
          requirementId: 'req_pay',
          requirementTitle: 'Online payment',
          criterion: 'Successful transactions are recorded.',
          status: 'pending',
          approvalStatus: 'SUGGESTED',
          humanEdited: false,
        },
      ],
    });

    expect(record.impacts.length).toBeGreaterThanOrEqual(4);
    expect(
      record.impacts.some((i) =>
        i.targetTitle.toLowerCase().includes('refund')
      )
    ).toBe(true);
    expect(
      record.impacts.some((i) =>
        i.targetTitle.toLowerCase().includes('subscription')
      )
    ).toBe(true);
    expect(
      record.impacts.some((i) => i.category === 'Definition of Done')
    ).toBe(true);
    expect(
      record.impacts.some((i) => i.severity === 'Direct impact')
    ).toBe(true);
  });
});

describe('Round 3 — Definition of Done Generator', () => {
  it('generates SUGGESTED criteria only for APPROVED requirements and deduplicates', () => {
    const reqs: RequirementItem[] = [
      {
        id: 'req_1',
        title: 'Online payment',
        exactQuote: 'online payment',
        interpretation: 'Support online payment at checkout.',
        status: 'STATED',
        approvalStatus: 'APPROVED',
        humanEdited: false,
        evidence: { verified: true, matchType: 'exact' },
      },
      {
        id: 'req_2',
        title: 'Admin panel',
        exactQuote: 'admin panel',
        interpretation: 'Admin dashboard.',
        status: 'UNCLEAR',
        approvalStatus: 'PENDING',
        humanEdited: false,
        evidence: { verified: true, matchType: 'exact' },
      },
    ];

    const first = generateDefinitionOfDone(reqs);
    expect(first.length).toBeGreaterThanOrEqual(5);
    expect(first.every((c) => c.requirementId === 'req_1')).toBe(true);
    expect(first.every((c) => c.approvalStatus === 'SUGGESTED')).toBe(true);

    // Calling again should not duplicate existing items
    const second = generateDefinitionOfDone(reqs, first);
    expect(second.length).toBe(first.length);
  });
});

describe('Round 3 — Client Approval Portal API & Security', () => {
  const sampleSnapshot = {
    projectTitle: 'Clothing Store Scope',
    projectType: 'ecommerce' as const,
    scopeVersion: 1,
    originalRequest: 'I want an online clothing store.',
    overview: 'Scope review for Clothing Store.',
    confirmedRequirements: [
      {
        id: 'req_1',
        title: 'Online store',
        interpretation: 'Build an online clothing store.',
        exactQuote: 'online clothing store',
      },
    ],
    unresolvedRequirements: [],
    deliverables: [
      { id: 'del_1', title: 'Home page', label: 'Supported by client request' as const },
    ],
    assumptions: ['Client provides product photos.'],
    exclusions: ['Post-launch maintenance.'],
    definitionOfDone: [],
    openQuestions: [],
  };

  it('creates hashed link, allows client approval, blocks duplicate submission, and marks outdated on scope bump', async () => {
    const storePath = makeTempStorePath();
    const store = new ApprovalStore(storePath);
    const app = createApp(undefined, store);

    // 1. Create link
    const createRes = await request(app)
      .post('/api/approvals')
      .send({ expiresInDays: 7, snapshot: sampleSnapshot });
    expect(createRes.status).toBe(201);
    const { shareId, token, ownerSecret } = createRes.body;
    expect(token).toBeTruthy();

    // Ensure raw token is NOT stored on disk
    const diskContent = fs.readFileSync(storePath, 'utf8');
    expect(diskContent).not.toContain(token);

    // 2. Invalid token returns 404
    const invalidRes = await request(app).get('/api/approvals/view/invalid_token_123456');
    expect(invalidRes.status).toBe(404);

    // 3. Client views scope
    const viewRes = await request(app).get(`/api/approvals/view/${token}`);
    expect(viewRes.status).toBe(200);
    expect(viewRes.body.decision).toBe('PENDING');

    // 4. Client approves scope
    const submitRes = await request(app)
      .post(`/api/approvals/view/${token}/respond`)
      .send({
        decision: 'APPROVED',
        clientName: 'Priya Sharma',
        clientComment: 'Looks good to start.',
      });
    expect(submitRes.status).toBe(200);
    expect(submitRes.body.decision).toBe('APPROVED');
    expect(submitRes.body.approvedVersion).toBe(1);

    // 5. Duplicate submission is blocked with 409
    const dupRes = await request(app)
      .post(`/api/approvals/view/${token}/respond`)
      .send({
        decision: 'CHANGES_REQUESTED',
        clientName: 'Priya Sharma',
      });
    expect(dupRes.status).toBe(409);

    // 6. Developer bumps scope version -> old approval becomes outdated
    const outdateRes = await request(app)
      .post(`/api/approvals/${shareId}/outdate`)
      .send({ scopeVersion: 2 });
    expect(outdateRes.status).toBe(200);
    expect(outdateRes.body.outdated).toBe(true);

    // 7. Wrong owner secret cannot revoke (403)
    const badRevoke = await request(app)
      .post(`/api/approvals/${shareId}/revoke`)
      .set('x-owner-secret', 'wrong_secret');
    expect(badRevoke.status).toBe(403);

    // 8. Valid owner secret revokes link
    const okRevoke = await request(app)
      .post(`/api/approvals/${shareId}/revoke`)
      .set('x-owner-secret', ownerSecret);
    expect(okRevoke.status).toBe(200);
    expect(okRevoke.body.revoked).toBe(true);
  });

  it('rejects submissions to revoked or expired links with 410', async () => {
    const store = new ApprovalStore(makeTempStorePath());
    const app = createApp(undefined, store);

    const createRes = await request(app)
      .post('/api/approvals')
      .send({ expiresInDays: 7, snapshot: sampleSnapshot });
    const { shareId, token, ownerSecret } = createRes.body;

    await request(app)
      .post(`/api/approvals/${shareId}/revoke`)
      .set('x-owner-secret', ownerSecret);

    const respondRes = await request(app)
      .post(`/api/approvals/view/${token}/respond`)
      .send({ decision: 'APPROVED', clientName: 'Test Client' });
    expect(respondRes.status).toBe(410);
  });

  it('handles edge cases: >5000 char request (400), invalid projectType (400), and multi-paragraph special chars (200)', async () => {
    const app = createApp({
      name: 'edge-test',
      isConfigured: () => false,
      extractRequirements: async () => {
        throw new Error('off');
      },
    });

    const tooLong = 'a'.repeat(5001);
    const resLong = await request(app).post('/api/analyze').send({
      clientRequest: tooLong,
      projectType: 'website',
      consentGiven: false,
      useAI: false,
    });
    expect(resLong.status).toBe(400);

    const resBadType = await request(app).post('/api/analyze').send({
      clientRequest: 'I need a website for my shop.',
      projectType: 'unknown_type',
      consentGiven: false,
      useAI: false,
    });
    expect(resBadType.status).toBe(400);

    const multiPara =
      'Hello!\n\nWe need an e-commerce website (B2C) — with "modern design" & online payment.\n\nPlease complete it next week!';
    const resMulti = await request(app).post('/api/analyze').send({
      clientRequest: multiPara,
      projectType: 'ecommerce',
      consentGiven: false,
      useAI: false,
    });
    expect(resMulti.status).toBe(200);
    expect(resMulti.body.requirements.length).toBeGreaterThanOrEqual(2);
  });
});
