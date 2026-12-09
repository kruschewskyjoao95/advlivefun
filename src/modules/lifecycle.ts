import { and, eq, inArray, lt, sql } from "drizzle-orm";
import { TOTAL_SILENCE_DAYS, addDays, retentionCutoffs } from "@/lib/rules";
import { db } from "@/server/db";
import {
  casePublications,
  conversationReports,
  conversations,
} from "@/server/db/schema";
import { notify } from "./notifications";

const open = () =>
  db
    .select({
      id: conversations.id,
      lawyerId: conversations.lawyerId,
      authorId: casePublications.authorId,
      createdAt: conversations.createdAt,
    })
    .from(conversations)
    .innerJoin(
      casePublications,
      eq(conversations.publicationId, casePublications.id),
    );

async function endConversations(
  rows: { id: string; lawyerId: string; authorId: string }[],
  reason: string,
) {
  if (!rows.length) return;
  await db
    .update(conversations)
    .set({
      status: "ended",
      endedReason: reason,
      endedAt: new Date(),
    })
    .where(
      inArray(
        conversations.id,
        rows.map((row) => row.id),
      ),
    );
  for (const row of rows) {
    await notify(row.authorId, "conversa_encerrada", row.id);
    await notify(row.lawyerId, "conversa_encerrada", row.id);
  }
}

/**
 * Relógios do produto, sem cron: roda quando alguém abre o feed, as conversas
 * ou o painel. Não há devolução automática de crédito por falta de resposta.
 */
export async function sweep() {
  try {
    const now = new Date();

    // Silêncio total por 30 dias: arquiva como somente leitura, sem devolver crédito nem vaga.
    const silent = await open().where(
      and(
        eq(conversations.status, "open"),
        lt(conversations.lastMessageAt, addDays(now, -TOTAL_SILENCE_DAYS)),
      ),
    );
    await endConversations(silent, "silence_30d");

    // Retenção de 90 dias (alinhada ao ROADMAP): aviso 15 dias antes e exclusão depois.
    // Denúncia pendente ou legal hold travam o prazo.
    const { warn, purge } = retentionCutoffs(now);
    const expiring = await open().where(lt(conversations.lastMessageAt, warn));
    for (const row of expiring) {
      await notify(row.authorId, "aviso_exclusao", row.id);
      await notify(row.lawyerId, "aviso_exclusao", row.id);
    }

    const purgeable = await open().where(
      and(
        lt(conversations.lastMessageAt, purge),
        eq(conversations.legalHold, false),
        sql`not exists (select 1 from ${conversationReports} r where r.conversation_id = ${conversations.id} and r.status = 'pending')`,
      ),
    );
    if (purgeable.length) {
      await db.delete(conversations).where(
        inArray(
          conversations.id,
          purgeable.map((row) => row.id),
        ),
      );
    }
  } catch {
    console.error("sweep_failed");
  }
}
