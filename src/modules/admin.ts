import { and, asc, desc, eq, ilike, inArray, or, sql } from "drizzle-orm";
import { TEST_CREDITS } from "@/lib/rules";
import { db } from "@/server/db";
import {
  auditEvents,
  casePublications,
  conversationReports,
  conversations,
  messages,
  postReports,
  user,
} from "@/server/db/schema";
import type { Actor } from "./access/session";

const reasonRule = (reason: string) =>
  reason.trim().length >= 5 ? null : "Informe o motivo (mínimo 5 caracteres).";

async function log(
  actorId: string,
  action: string,
  targetType: string,
  targetId: string,
  reason?: string,
) {
  await db
    .insert(auditEvents)
    .values({ actorId, action, targetType, targetId, reason: reason ?? null });
}

const total = async (rows: Promise<{ total: number }[]>) =>
  Number((await rows)[0].total);

export async function queueCounts() {
  const [validations, posts, chats, suspensions] = await Promise.all([
    total(
      db
        .select({ total: sql<number>`count(*)` })
        .from(user)
        .where(
          and(
            eq(user.validationStatus, "pending"),
            inArray(user.role, ["client", "lawyer"]),
          ),
        ),
    ),
    total(
      db
        .select({ total: sql<number>`count(*)` })
        .from(postReports)
        .where(eq(postReports.status, "pending")),
    ),
    total(
      db
        .select({ total: sql<number>`count(*)` })
        .from(conversationReports)
        .where(eq(conversationReports.status, "pending")),
    ),
    total(
      db
        .select({ total: sql<number>`count(*)` })
        .from(user)
        .where(
          or(
            sql`${user.removedAt} is not null`,
            sql`${user.suspendedUntil} > now()`,
          ),
        ),
    ),
  ]);
  return { validations, posts, chats, suspensions };
}

export async function pendingValidations() {
  return db
    .select({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      createdAt: user.createdAt,
    })
    .from(user)
    .where(
      and(eq(user.validationStatus, "pending"), inArray(user.role, ["client", "lawyer"])),
    )
    .orderBy(user.createdAt);
}

export async function getValidation(admin: Actor, userId: string) {
  await log(admin.id, "ler_validacao", "user", userId);
  const [row] = await db
    .select({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      cpf: user.cpf,
      phone: user.phone,
      oabNumber: user.oabNumber,
      oabUf: user.oabUf,
      validationStatus: user.validationStatus,
    })
    .from(user)
    .where(eq(user.id, userId));
  return row ?? null;
}

export async function decideValidation(
  admin: Actor,
  userId: string,
  approve: boolean,
  reason: string,
) {
  const invalid = reasonRule(reason);
  if (invalid) return invalid;

  const [target] = await db
    .select({ role: user.role })
    .from(user)
    .where(eq(user.id, userId));
  if (!target) return "Conta não encontrada.";

  await db
    .update(user)
    .set({
      validationStatus: approve ? "approved" : "rejected",
      validationNote: reason.trim(),
      ...(approve && target.role === "lawyer"
        ? { credits: sql`greatest(${user.credits}, ${TEST_CREDITS})` }
        : {}),
    })
    .where(eq(user.id, userId));
  await log(admin.id, approve ? "aprovar_validacao" : "reprovar_validacao", "user", userId, reason);
  return null;
}

export async function pendingPostReports() {
  return db
    .select({
      id: postReports.id,
      reason: postReports.reason,
      createdAt: postReports.createdAt,
      area: casePublications.area,
      city: casePublications.city,
      summary: casePublications.summary,
    })
    .from(postReports)
    .innerJoin(casePublications, eq(postReports.publicationId, casePublications.id))
    .where(eq(postReports.status, "pending"))
    .orderBy(postReports.createdAt);
}

export async function getPostReport(admin: Actor, reportId: string) {
  const [report] = await db
    .select({
      id: postReports.id,
      reason: postReports.reason,
      status: postReports.status,
      area: casePublications.area,
      city: casePublications.city,
      uf: casePublications.uf,
      summary: casePublications.summary,
    })
    .from(postReports)
    .innerJoin(casePublications, eq(postReports.publicationId, casePublications.id))
    .where(eq(postReports.id, reportId));
  if (!report) return null;
  await log(admin.id, "ler_denuncia_post", "post_report", reportId);
  return report;
}

export async function decidePostReport(
  admin: Actor,
  reportId: string,
  decision: "restored" | "removed",
  reason: string,
) {
  const invalid = reasonRule(reason);
  if (invalid) return invalid;

  const [report] = await db
    .select({ publicationId: postReports.publicationId })
    .from(postReports)
    .where(and(eq(postReports.id, reportId), eq(postReports.status, "pending")));
  if (!report) return "Denúncia não encontrada.";

  await db.transaction(async (tx) => {
    await tx
      .update(postReports)
      .set({
        status: decision,
        decidedBy: admin.id,
        decidedAt: new Date(),
        decisionReason: reason.trim(),
      })
      .where(eq(postReports.id, reportId));
    await tx
      .update(casePublications)
      .set(
        decision === "restored"
          ? { status: "active" }
          : { status: "removed", removedAt: new Date() },
      )
      .where(eq(casePublications.id, report.publicationId));
    await tx.insert(auditEvents).values({
      actorId: admin.id,
      action: decision === "restored" ? "devolver_publicacao" : "remover_publicacao",
      targetType: "post_report",
      targetId: reportId,
      reason: reason.trim(),
    });
  });
  return null;
}

export async function pendingConversationReports() {
  return db
    .select({
      id: conversationReports.id,
      reason: conversationReports.reason,
      createdAt: conversationReports.createdAt,
      conversationId: conversationReports.conversationId,
      area: casePublications.area,
      city: casePublications.city,
    })
    .from(conversationReports)
    .innerJoin(
      conversations,
      eq(conversationReports.conversationId, conversations.id),
    )
    .innerJoin(casePublications, eq(conversations.publicationId, casePublications.id))
    .where(eq(conversationReports.status, "pending"))
    .orderBy(conversationReports.createdAt);
}

/**
 * Preserva sigilo profissional (CED arts. 35–37): o painel nunca lê o histórico
 * completo. Se a pessoa autora denunciar a abordagem inicial, exibe apenas a 1ª
 * mensagem do advogado; se o advogado denunciar, exibe apenas metadados.
 */
export async function getReportedConversation(admin: Actor, reportId: string) {
  const [row] = await db
    .select({
      id: conversationReports.id,
      conversationId: conversationReports.conversationId,
      reporterId: conversationReports.reporterId,
      reason: conversationReports.reason,
      status: conversationReports.status,
      createdAt: conversationReports.createdAt,
      authorId: casePublications.authorId,
      lawyerId: conversations.lawyerId,
      area: casePublications.area,
      city: casePublications.city,
      uf: casePublications.uf,
      legalHold: conversations.legalHold,
    })
    .from(conversationReports)
    .innerJoin(
      conversations,
      eq(conversationReports.conversationId, conversations.id),
    )
    .innerJoin(casePublications, eq(conversations.publicationId, casePublications.id))
    .where(eq(conversationReports.id, reportId));
  if (!row) return null;

  const reportedByClient = row.reporterId === row.authorId;
  await log(
    admin.id,
    reportedByClient ? "ler_primeira_abordagem_denunciada" : "ler_metadados_denuncia_conversa",
    "conversation",
    row.conversationId,
    row.reason,
  );

  const [firstApproach] = reportedByClient
    ? await db
        .select({ body: messages.body, createdAt: messages.createdAt })
        .from(messages)
        .where(
          and(
            eq(messages.conversationId, row.conversationId),
            eq(messages.senderId, row.lawyerId),
          ),
        )
        .orderBy(asc(messages.createdAt), asc(messages.id))
        .limit(1)
    : [];

  return {
    report: row,
    reportedByClient,
    firstApproach: firstApproach ?? null,
  };
}

export async function decideConversationReport(
  admin: Actor,
  reportId: string,
  decision: "closed" | "dismissed",
  reason: string,
) {
  const invalid = reasonRule(reason);
  if (invalid) return invalid;

  const [report] = await db
    .select({ conversationId: conversationReports.conversationId })
    .from(conversationReports)
    .where(
      and(
        eq(conversationReports.id, reportId),
        eq(conversationReports.status, "pending"),
      ),
    );
  if (!report) return "Denúncia não encontrada.";

  await db.transaction(async (tx) => {
    await tx
      .update(conversationReports)
      .set({
        status: decision,
        decidedBy: admin.id,
        decidedAt: new Date(),
        decisionReason: reason.trim(),
      })
      .where(eq(conversationReports.id, reportId));
    if (decision === "closed") {
      await tx
        .update(conversations)
        .set({ status: "ended", endedReason: "report", endedAt: new Date() })
        .where(eq(conversations.id, report.conversationId));
    }
    await tx.insert(auditEvents).values({
      actorId: admin.id,
      action: decision === "closed" ? "encerrar_conversa" : "arquivar_denuncia",
      targetType: "conversation_report",
      targetId: reportId,
      reason: reason.trim(),
    });
  });
  return null;
}

/** Ordem judicial ou investigação ativa: trava o prazo de apagamento. */
export async function setLegalHold(
  admin: Actor,
  conversationId: string,
  hold: boolean,
  reason: string,
) {
  const invalid = reasonRule(reason);
  if (invalid) return invalid;
  await db
    .update(conversations)
    .set({ legalHold: hold })
    .where(eq(conversations.id, conversationId));
  await log(
    admin.id,
    hold ? "aplicar_legal_hold" : "liberar_legal_hold",
    "conversation",
    conversationId,
    reason,
  );
  return null;
}

export async function activeSuspensions() {
  return db
    .select({
      id: user.id,
      email: user.email,
      suspendedUntil: user.suspendedUntil,
      removedAt: user.removedAt,
    })
    .from(user)
    .where(
      or(sql`${user.removedAt} is not null`, sql`${user.suspendedUntil} > now()`),
    )
    .orderBy(desc(user.suspendedUntil));
}

export async function liftSuspension(admin: Actor, userId: string, reason: string) {
  const invalid = reasonRule(reason);
  if (invalid) return invalid;
  await db
    .update(user)
    .set({ suspendedUntil: null, removedAt: null })
    .where(eq(user.id, userId));
  await log(admin.id, "levantar_suspensao", "user", userId, reason);
  return null;
}

export async function removeUser(admin: Actor, userId: string, reason: string) {
  const invalid = reasonRule(reason);
  if (invalid) return invalid;
  await db
    .update(user)
    .set({ removedAt: new Date(), suspendedUntil: null })
    .where(eq(user.id, userId));
  await log(admin.id, "remover_definitivamente", "user", userId, reason);
  return null;
}

export async function adjustCredits(
  admin: Actor,
  userId: string,
  delta: number,
  reason: string,
) {
  const invalid = reasonRule(reason);
  if (invalid) return invalid;
  if (!Number.isInteger(delta) || delta === 0) return "Informe um ajuste diferente de zero.";
  await db
    .update(user)
    .set({ credits: sql`greatest(${user.credits} + ${delta}, 0)` })
    .where(eq(user.id, userId));
  await log(admin.id, delta > 0 ? "dar_credito" : "tirar_credito", "user", userId, reason);
  return null;
}

/** Busca por e-mail ou ID, para um caso concreto; fica registrada. */
export async function findUser(admin: Actor, query: string) {
  const term = query.trim();
  if (term.length < 3) return [];
  await log(admin.id, "buscar_usuario", "user", term);
  return db
    .select({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      validationStatus: user.validationStatus,
      credits: user.credits,
      suspendedUntil: user.suspendedUntil,
      removedAt: user.removedAt,
    })
    .from(user)
    .where(or(ilike(user.email, `%${term}%`), eq(user.id, term)))
    .limit(20);
}

export async function auditLog() {
  return db
    .select({
      id: auditEvents.id,
      action: auditEvents.action,
      targetType: auditEvents.targetType,
      targetId: auditEvents.targetId,
      reason: auditEvents.reason,
      createdAt: auditEvents.createdAt,
      actor: user.email,
    })
    .from(auditEvents)
    .innerJoin(user, eq(auditEvents.actorId, user.id))
    .orderBy(desc(auditEvents.createdAt))
    .limit(100);
}
