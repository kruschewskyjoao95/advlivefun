import { and, desc, eq, gte, sql } from "drizzle-orm";
import { z } from "zod";
import { POST_CITIES, splitCity } from "@/lib/city";
import {
  MAX_SUMMARY,
  MIN_SUMMARY,
  publicationLimit,
  summaryViolations,
} from "@/lib/rules";
import { AREAS } from "@/lib/signup-options";
import { db } from "@/server/db";
import { casePublications, conversations, postReports } from "@/server/db/schema";
import { notify } from "./notifications";

export const CONSENT_VERSION = "publicacao-v2";

export const publicationSchema = z.object({
  area: z
    .enum(AREAS)
    .refine((area) => area !== "Outra", "Escolha uma área."),
  city: z.enum(POST_CITIES),
  summary: z
    .string()
    .trim()
    .min(MIN_SUMMARY, `Descreva a dúvida em pelo menos ${MIN_SUMMARY} caracteres.`)
    .max(MAX_SUMMARY, `O resumo pode ter até ${MAX_SUMMARY} caracteres.`),
  consent: z.literal("on", "Confirme o alcance para publicar."),
});

export type PublicationInput = z.infer<typeof publicationSchema>;

/** null quando o resumo serve; senão a mensagem, sem o valor detectado. */
export function summaryError(summary: string) {
  const [category] = summaryViolations(summary);
  return category ? `${category} não é permitido no resumo público.` : null;
}

export function validatePublication(input: unknown) {
  const parsed = publicationSchema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.issues[0].message } as const;
  }
  return { data: parsed.data, error: summaryError(parsed.data.summary) } as const;
}

/** Vagas ocupadas: cada conversa criada ocupa uma vaga em definitivo. */
export const occupiedSlots = sql<number>`(select count(*) from ${conversations} c where c.publication_id = "case_publications"."id")`;

export async function publish(authorId: string, input: PublicationInput) {
  const [limit, recent] = await Promise.all([
    ownCounts(authorId),
    recentCount(authorId),
  ]);
  const blocked = publicationLimit({
    activeCount: limit.activeCount,
    sameAreaActive: limit.areas.filter((area) => area === input.area).length,
    last30Days: recent,
  });
  if (blocked) return blocked;

  const { city, uf } = splitCity(input.city);
  await db.insert(casePublications).values({
    authorId,
    area: input.area,
    city,
    uf,
    summary: input.summary.trim(),
    consentVersion: CONSENT_VERSION,
  });
  return null;
}

async function ownCounts(authorId: string) {
  const rows = await db
    .select({ area: casePublications.area })
    .from(casePublications)
    .where(
      and(
        eq(casePublications.authorId, authorId),
        eq(casePublications.status, "active"),
      ),
    );
  return { activeCount: rows.length, areas: rows.map((row) => row.area) };
}

async function recentCount(authorId: string) {
  const [{ count }] = await db
    .select({ count: sql<number>`count(*)` })
    .from(casePublications)
    .where(
      and(
        eq(casePublications.authorId, authorId),
        gte(casePublications.createdAt, new Date(Date.now() - 30 * 86_400_000)),
      ),
    );
  return Number(count);
}

/** Editar só vale enquanto ninguém iniciou conversa (Q26). */
export async function editPublication(
  authorId: string,
  id: string,
  input: PublicationInput,
) {
  const [row] = await db
    .select({ status: casePublications.status })
    .from(casePublications)
    .where(
      and(eq(casePublications.id, id), eq(casePublications.authorId, authorId)),
    );
  if (!row || row.status === "removed") return "Publicação não encontrada.";

  const [{ count }] = await db
    .select({ count: sql<number>`count(*)` })
    .from(conversations)
    .where(eq(conversations.publicationId, id));
  if (Number(count) > 0) {
    return "Não é possível editar depois do primeiro contato.";
  }

  const { city, uf } = splitCity(input.city);
  await db
    .update(casePublications)
    .set({ area: input.area, city, uf, summary: input.summary.trim(), updatedAt: new Date() })
    .where(eq(casePublications.id, id));
  return null;
}

/** Remover tira do feed e não toca nas conversas (Q31). */
export async function removePublication(authorId: string, id: string) {
  await db
    .update(casePublications)
    .set({ status: "removed", removedAt: new Date() })
    .where(
      and(eq(casePublications.id, id), eq(casePublications.authorId, authorId)),
    );
  return null;
}

export async function listOwnPublications(authorId: string) {
  return db
    .select({
      id: casePublications.id,
      area: casePublications.area,
      city: casePublications.city,
      uf: casePublications.uf,
      summary: casePublications.summary,
      status: casePublications.status,
      createdAt: casePublications.createdAt,
      contacts: occupiedSlots,
      conversations: sql<number>`(select count(*) from ${conversations} c where c.publication_id = "case_publications"."id")`,
    })
    .from(casePublications)
    .where(eq(casePublications.authorId, authorId))
    .orderBy(desc(casePublications.createdAt));
}

export async function getOwnPublication(authorId: string, id: string) {
  const [row] = await db
    .select({
      id: casePublications.id,
      area: casePublications.area,
      city: casePublications.city,
      summary: casePublications.summary,
      status: casePublications.status,
      conversations: sql<number>`(select count(*) from ${conversations} c where c.publication_id = "case_publications"."id")`,
    })
    .from(casePublications)
    .where(
      and(eq(casePublications.id, id), eq(casePublications.authorId, authorId)),
    );
  return row ?? null;
}

/** Feed do advogado: cronológico, com filtros neutros de área, UF e cidade. */
export async function listFeed(
  lawyerId: string,
  filter: { area?: string; city?: string; uf?: string },
) {
  const where = [eq(casePublications.status, "active")];
  if (filter.area) where.push(eq(casePublications.area, filter.area));
  if (filter.city) where.push(eq(casePublications.city, filter.city));
  if (filter.uf) where.push(eq(casePublications.uf, filter.uf));

  return db
    .select({
      id: casePublications.id,
      area: casePublications.area,
      city: casePublications.city,
      uf: casePublications.uf,
      summary: casePublications.summary,
      createdAt: casePublications.createdAt,
      contacts: occupiedSlots,
      mine: sql<boolean>`exists (select 1 from ${conversations} c where c.publication_id = "case_publications"."id" and c.lawyer_id = ${lawyerId})`,
    })
    .from(casePublications)
    .where(and(...where))
    .orderBy(desc(casePublications.createdAt))
    .limit(50);
}

export async function getFeedPost(lawyerId: string, id: string) {
  const [post] = await db
    .select({
      id: casePublications.id,
      area: casePublications.area,
      city: casePublications.city,
      uf: casePublications.uf,
      summary: casePublications.summary,
      status: casePublications.status,
      contacts: occupiedSlots,
      mine: sql<boolean>`exists (select 1 from ${conversations} c where c.publication_id = "case_publications"."id" and c.lawyer_id = ${lawyerId})`,
    })
    .from(casePublications)
    .where(eq(casePublications.id, id));
  return post ?? null;
}

/** Denunciada, a publicação sai do feed na hora até a revisão (Q27). */
export async function reportPublication(
  reporterId: string,
  id: string,
  reason: string,
) {
  const result = await db.transaction(async (tx) => {
    const [row] = await tx
      .update(casePublications)
      .set({ status: "reported" })
      .where(
        and(eq(casePublications.id, id), eq(casePublications.status, "active")),
      )
      .returning({ authorId: casePublications.authorId });
    if (!row) return null;
    await tx.insert(postReports).values({ publicationId: id, reporterId, reason });
    return row;
  });
  if (!result) return "Esta publicação não está mais disponível.";
  await notify(result.authorId, "publicacao_em_revisao", id);
  return null;
}
