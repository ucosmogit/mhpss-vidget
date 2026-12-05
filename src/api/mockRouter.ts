import { Router } from 'express';
import { z } from 'zod';
import {
  VERIFIED_REGISTRY,
  REGISTRY_GATES,
  PRIMARY_SOURCES,
  computeRegistryAuditStats,
} from '../data/verifiedRegistry.ts';

const mockRouter = Router();

const handshakeSchema = z.object({
  artifactId: z.string().trim().min(1).max(120),
  registryCodes: z.array(z.string().trim().regex(/^R-\d{3}$/)).min(1).max(50),
  unverifiedImpactPct: z.number().min(0).max(100),
  notes: z.string().trim().max(500).optional(),
});

const externalInstrumentsPayload = [
  {
    id: 'wb-phcpi',
    organization: 'World Bank',
    product: 'PHCPI & Vital Signs Profile (Progression Model)',
    methodology: '4 pillars · 33 subdomains rubric grading (Financing, Capacity, Performance, Equity)',
    sourceUrl: 'https://improvingphc.org/',
    pageLocator: 'PHC Progression Model Assessment Guide',
    keyMetric: '4 pillars · 33 subdomains',
    cadence: 'Periodic (2–5 year facility/household cycles)',
    ukraineRole: 'Structured readiness grading for PHC facilities beyond binary reporting',
  },
  {
    id: 'wb-sdi',
    organization: 'World Bank',
    product: 'Service Delivery Indicators (SDI — Health)',
    methodology: '2-visit facility audit (announced + unannounced) + clinical vignettes (know-do gap)',
    sourceUrl: 'https://www.sdindicators.org/',
    pageLocator: 'SDI Health Survey Methodology & Vignettes Protocol',
    keyMetric: '2-visit facility audit + vignettes',
    cadence: 'Snapshot facility audits',
    ukraineRole: 'Last-mile diagnostic quality & provider absenteeism audit for mhGAP / PM+',
  },
  {
    id: 'wb-hefpi',
    organization: 'World Bank',
    product: 'HEFPI (Health Equity and Financial Protection Indicators)',
    methodology: 'Harmonization of >1,600 household surveys (DHS/MICS) by income quintiles & OOP spending',
    sourceUrl: 'https://datatopics.worldbank.org/health-equity-and-financial-protection/',
    pageLocator: 'HEFPI DataBank Methodology (~200 countries)',
    keyMetric: '>1,600 harmonized surveys',
    cadence: 'Retrospective survey harmonization',
    ukraineRole: 'Tracking out-of-pocket household spending on informal psychological services',
  },
  {
    id: 'wb-heal',
    organization: 'World Bank',
    product: 'HEAL Ukraine (P180245) Results Framework & PBCs',
    methodology: 'World Bank IPF Results Measurement / Disbursement PBC milestones',
    sourceUrl: 'https://documents.worldbank.org/curated/en/099155012092231772',
    pageLocator: 'Results Framework & Component 1 (PAD5232 + ISR)',
    keyMetric: '655,000+ cumulative MHPSS beneficiaries (Component 1)',
    cadence: 'PBC / ISR reporting milestones',
    ukraineRole: 'Performance-Based Conditions disbursement tracking ($100M IBRD Component 1)',
  },
  {
    id: 'mhi-ehp',
    organization: 'McKinsey Health Institute',
    product: 'Employee Health Platform (WEF/MHI Thriving Workplaces, Jan 2025)',
    methodology: 'Standardized workforce holistic health survey (n > 30,000, 30 countries) + presenteeism index',
    sourceUrl: 'https://www.mckinsey.com/mhi/our-insights/thriving-workplaces-how-employers-can-improve-productivity-and-change-lives',
    pageLocator: 'Executive Summary & Survey Findings, pp. 4–8 (43 pp.)',
    keyMetric: '57% global good holistic health; presenteeism index',
    cadence: 'Periodic workforce assessments',
    ukraineRole: 'Capturing productivity loss from presenteeism missed by ICD-10/11 sick leave data',
  },
  {
    id: 'mhi-bcd',
    organization: 'McKinsey Health Institute',
    product: 'Global Brain Capital Dashboard & Healthspan Model',
    methodology: '3 pillars (Brain Health, Brain Skills, Drivers) · >60–100 harmonized indicators · OECD/EMEA NIPI',
    sourceUrl: 'https://research.euromed-economists.org/brain-capital-dashboard/',
    pageLocator: 'Global Brain Capital Dashboard Pillars Documentation',
    keyMetric: '3 pillars · 100+ indicators · IHME DALY',
    cadence: 'Annual macro datasets',
    ukraineRole: 'Linking WHODAS 2.0 functional recovery with Brain Skills reskilling and healthspan',
  },
];

// Explicit mockup contract payload for external artifact testing (clearly marked isMockup: true)
const mockupEcozReferrals = [
  {
    contractVersion: 'mockup-bus-v1',
    isMockup: true,
    tokenizedReferralId: 'MOCK-REF-2026-0001',
    sourceMis: 'ActivityInfo / KoBoToolbox (Humanitarian MHPSS TWG)',
    targetRegistry: 'ЕСОЗ / НСЗУ (ПМД mhGAP)',
    interventionProtocol: 'WHO PM+ (5 sessions)',
    paraprofessionalRoleCode: 'PM_PLUS_FACILITATOR_DRAFT',
    syncStatus: 'PENDING_GATEWAY_SPEC',
    note: 'Демонстраційний контрактний payload для тестування API-шлюзу MIS → ЕСОЗ. Не є реальними клінічними даними.',
  },
  {
    contractVersion: 'mockup-bus-v1',
    isMockup: true,
    tokenizedReferralId: 'MOCK-REF-2026-0002',
    sourceMis: 'Mobile Multidisciplinary Team (Offline Batch)',
    targetRegistry: 'ЕСОЗ / НСЗУ (Спеціалізована Психіатрія)',
    interventionProtocol: 'WET (5 sessions PTSD, VA/DoD)',
    paraprofessionalRoleCode: 'CLINICAL_PSYCHOLOGIST_EHR',
    syncStatus: 'SCHEMA_VALIDATED_MOCK',
    note: 'Демонстраційний контрактний payload для тестування офлайн-імпорту під час блекаутів.',
  },
];

mockRouter.get('/openapi.json', (req, res) => {
  const host = req.get('host');
  const baseUrl = process.env.APP_URL || (host ? `${req.protocol}://${host}` : 'http://localhost:3000');

  res.json({
    openapi: '3.1.0',
    info: {
      title: 'MHPSS Strategic Registry & Cloud SQL Audit API',
      version: '1.0.0',
      description:
        'Read-Only Registry (DATA-3 verified passports), Mockup Bus API for MIS → ЕСОЗ contract testing, and Firebase-authenticated Cloud SQL Append-Only Audit API.',
    },
    servers: [{ url: baseUrl }],
    components: {
      securitySchemes: {
        FirebaseBearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'Firebase ID Token (project gen-lang-client-0973257214)',
        },
      },
    },
    paths: {
      '/api/v1/mock/registry/passports': {
        get: {
          summary: 'Get canonical verified registry rows and quality gates',
          responses: { '200': { description: 'Verified registry passports & gates' } },
        },
      },
      '/api/v1/mock/sources': {
        get: {
          summary: 'Get primary academic and institutional sources with page locators',
          responses: { '200': { description: 'Attributed source list' } },
        },
      },
      '/api/v1/mock/ecoz/referrals': {
        get: {
          summary: 'Get MIS → ЕСОЗ contract mockup payloads (explicitly tagged isMockup: true)',
          responses: { '200': { description: 'Mockup contract referral payloads' } },
        },
      },
      '/api/v1/mock/wb/instruments': {
        get: {
          summary: 'Get applied World Bank & McKinsey Health Institute instrument specs',
          responses: { '200': { description: 'External analytical instruments' } },
        },
      },
      '/api/v1/mock/handshake/verify': {
        post: {
          summary: 'Verify an external artifact payload against Anti-Haltura <=5% / >10% gates',
          responses: {
            '200': { description: 'Verification receipt' },
            '400': { description: 'Validation error' },
          },
        },
      },
      '/api/audit/history': {
        get: {
          summary: 'Fetch append-only Cloud SQL audit exports and verifier annotations',
          security: [{ FirebaseBearerAuth: [] }],
          responses: { '200': { description: 'Audit history' }, '401': { description: 'Unauthorized' } },
        },
      },
      '/api/audit/exports': {
        post: {
          summary: 'Append an audit export record (CSV, Drive, Sheets, Slides) to Cloud SQL',
          security: [{ FirebaseBearerAuth: [] }],
          responses: { '201': { description: 'Created' }, '401': { description: 'Unauthorized' } },
        },
      },
      '/api/audit/annotations': {
        post: {
          summary: 'Append a verifier annotation bound to an R-xxx code in Cloud SQL',
          security: [{ FirebaseBearerAuth: [] }],
          responses: { '201': { description: 'Created' }, '401': { description: 'Unauthorized' } },
        },
      },
    },
  });
});

mockRouter.get('/registry/passports', (_req, res) => {
  res.json({
    registryFile: 'public/assets/aistudio/_REGISTRY_5af02b6b.csv',
    gatesFile: 'public/assets/aistudio/_REGISTRY_GATES_3571bff0.csv',
    stats: computeRegistryAuditStats(VERIFIED_REGISTRY),
    passports: VERIFIED_REGISTRY,
    gates: REGISTRY_GATES,
  });
});

mockRouter.get('/sources', (_req, res) => {
  res.json({
    count: PRIMARY_SOURCES.length,
    sources: PRIMARY_SOURCES,
  });
});

mockRouter.get('/ecoz/referrals', (_req, res) => {
  res.json({
    isMockup: true,
    warning:
      'MOCKUP CONTRACT BUS: Ці приклади призначені виключно для тестування схеми підключення MIS → ЕСОЗ і не враховуються у верифікованій статистиці.',
    referrals: mockupEcozReferrals,
  });
});

mockRouter.get('/wb/instruments', (_req, res) => {
  res.json({
    count: externalInstrumentsPayload.length,
    instruments: externalInstrumentsPayload,
  });
});

mockRouter.post('/handshake/verify', (req, res) => {
  const parsed = handshakeSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      status: 'INVALID_PAYLOAD',
      issues: parsed.error.issues,
    });
    return;
  }

  const { artifactId, registryCodes, unverifiedImpactPct, notes } = parsed.data;
  const knownCodes = new Set(VERIFIED_REGISTRY.map((r) => r.code));
  const unknownCodes = registryCodes.filter((c) => !knownCodes.has(c));

  const gateResult =
    unknownCodes.length > 0
      ? 'REJECT_UNKNOWN_REGISTRY_CODE'
      : unverifiedImpactPct > 10
        ? 'REJECT_OVER_10_PCT_UNVERIFIED'
        : unverifiedImpactPct > 5
          ? 'WARN_OVER_5_PCT_THRESHOLD'
          : 'PASS_ANTI_HALTURA_GATES';

  res.json({
    artifactId,
    gateResult,
    accepted: gateResult === 'PASS_ANTI_HALTURA_GATES',
    unverifiedImpactPct,
    thresholdPolicy: '≤ 5% pass; > 10% automatic rejection',
    verifiedCodesMatched: registryCodes.filter((c) => knownCodes.has(c)),
    unknownCodes,
    notes: notes ?? null,
    checkedAt: new Date().toISOString(),
  });
});

export default mockRouter;
