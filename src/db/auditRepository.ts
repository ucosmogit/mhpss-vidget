import { desc, eq } from 'drizzle-orm';
import { db } from './index.ts';
import { auditAnnotations, auditExports, users } from './schema.ts';

export interface CreateAuditExportInput {
  userId: number;
  exportType: string;
  title: string;
  registryCodeCount: number;
  unverifiedImpactPct: string;
  externalResourceId?: string | null;
  externalUrl?: string | null;
}

export interface CreateAuditAnnotationInput {
  userId: number;
  registryCode: string;
  note: string;
}

export async function getAuditHistory(uid: string) {
  try {
    const exportsList = await db
      .select({
        id: auditExports.id,
        exportType: auditExports.exportType,
        title: auditExports.title,
        registryCodeCount: auditExports.registryCodeCount,
        unverifiedImpactPct: auditExports.unverifiedImpactPct,
        externalResourceId: auditExports.externalResourceId,
        externalUrl: auditExports.externalUrl,
        createdAt: auditExports.createdAt,
        authorEmail: users.email,
      })
      .from(auditExports)
      .innerJoin(users, eq(auditExports.userId, users.id))
      .where(eq(users.uid, uid))
      .orderBy(desc(auditExports.createdAt))
      .limit(50);

    const annotationsList = await db
      .select({
        id: auditAnnotations.id,
        registryCode: auditAnnotations.registryCode,
        note: auditAnnotations.note,
        createdAt: auditAnnotations.createdAt,
        authorEmail: users.email,
      })
      .from(auditAnnotations)
      .innerJoin(users, eq(auditAnnotations.userId, users.id))
      .where(eq(users.uid, uid))
      .orderBy(desc(auditAnnotations.createdAt))
      .limit(100);

    return {
      exports: exportsList,
      annotations: annotationsList,
    };
  } catch (error) {
    console.error('Database audit history query failed:', error);
    throw new Error('Failed to load audit history from database.', { cause: error });
  }
}

export async function createAuditExport(input: CreateAuditExportInput) {
  try {
    const [inserted] = await db
      .insert(auditExports)
      .values({
        userId: input.userId,
        exportType: input.exportType,
        title: input.title,
        registryCodeCount: input.registryCodeCount,
        unverifiedImpactPct: input.unverifiedImpactPct,
        externalResourceId: input.externalResourceId ?? null,
        externalUrl: input.externalUrl ?? null,
      })
      .returning();

    return inserted;
  } catch (error) {
    console.error('Database audit export insert failed:', error);
    throw new Error('Failed to record audit export.', { cause: error });
  }
}

export async function createAuditAnnotation(input: CreateAuditAnnotationInput) {
  try {
    const [inserted] = await db
      .insert(auditAnnotations)
      .values({
        userId: input.userId,
        registryCode: input.registryCode,
        note: input.note,
      })
      .returning();

    return inserted;
  } catch (error) {
    console.error('Database audit annotation insert failed:', error);
    throw new Error('Failed to record audit annotation.', { cause: error });
  }
}
