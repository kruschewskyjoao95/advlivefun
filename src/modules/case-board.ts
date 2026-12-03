import { and, desc, eq, ilike, sql } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/server/db";
import { casePublications, conversations } from "@/server/db/schema";
import { AREAS } from "@/lib/signup-options";
import { POST_CITIES, splitCity } from "@/lib/city";
import { findIdentifiers, identifierViolation } from "@/lib/compliance";

export const CONSENT_VERSION = "publicacao-v1";
export const MAX_CONTACTS = 2;

const summaryRule = z
  .string()
  .trim()
  .min(20, "Descreva a dúvida em pelo menos 20 caracteres.")
  .max(600, "O resumo pode ter até 600 caracteres.");

export const publicationSchema = z.object({
  area: z.enum(AREAS).refine((area) => area !== "Outra", "Escolha uma área."),
  city: z.enum(POST_CITIES),
  summary: summaryRule,
  consent: z.literal("on", "Confirme o alcance para publicar."),
});

export type PublicationInput = z.infer<typeof publicationSchema>;

/** Valida o texto e bloqueia identificadores; nunca devolve o valor detectado. */
export function publicationViolations(input: PublicationInput) {
  return findIdentifiers(input.summary).map((category) =>
    identifierViolation(category),
  );
}

export async function publish(authorId: string, input: PublicationInput) {
  const { city, uf } = splitCity(input.city);
  const [created] = await db
    .insert(casePublications)
    .values({
      authorId,
      area: input.area,
      city,
      uf,
      summary: input.summary.trim(),
      consentVersion: CONSENT_VERSION,
    })
    .returning({ id: casePublications.id });
  return created;
}

export async function listPublications(filter: { q?: string; area?: string }) {
  // Coluna qualificada à mão: dentro da subconsulta o drizzle emite só "id".
  const contacts = sql<number>`(select count(*) from ${conversations} c where c.publication_id = "case_publications"."id")`;
  const where = [];
  if (filter.q?.trim()) {
    const term = `%${filter.q.trim().replace(/[%_\\]/g, "\\$&")}%`;
    where.push(ilike(casePublications.summary, term));
  }
  if (filter.area) where.push(eq(casePublications.area, filter.area));

  return db
    .select({
      id: casePublications.id,
      area: casePublications.area,
      city: casePublications.city,
      uf: casePublications.uf,
      summary: casePublications.summary,
      createdAt: casePublications.createdAt,
      contacts,
    })
    .from(casePublications)
    .where(where.length ? and(...where) : undefined)
    .orderBy(desc(casePublications.createdAt))
    .limit(50);
}

export type PublicationCard = Awaited<ReturnType<typeof listPublications>>[number];
