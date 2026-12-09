import { and, asc, desc, eq, inArray, or, sql } from "drizzle-orm";
import { z } from "zod";
import { validateInformativeProfile, validateLawyerReply } from "@/lib/compliance";
import { MAX_CONTACTS, MAX_MESSAGE } from "@/lib/rules";
import { db } from "@/server/db";
import {
  casePublications,
  conversationReports,
  conversations,
  messages,
  user,
} from "@/server/db/schema";
import type { Actor } from "./access/session";
import { notify } from "./notifications";

export const messageSchema = z
  .string()
  .trim()
  .min(2, "Escreva a mensagem.")
  .max(MAX_MESSAGE, `A mensagem pode ter até ${MAX_MESSAGE} caracteres.`);

type Failure = { error: string };

/**
 * Ocupa uma vaga, consome o crédito e cria a conversa na mesma transação.
 * Não há reembolso automático por falta de resposta: estorno é só manual
 * em caso de spam, fraude ou identidade falsa.
 */
export async function startConversation(
  lawyer: Actor,
  publicationId: string,
  text: string,
): Promise<{ id: string; resumed?: boolean } | Failure> {
  const promotional = validateInformativeProfile(text);
  if (!promotional.approved) {
    return { error: promotional.violations[0] ?? "Revise a mensagem." };
  }

  const result = await db.transaction(async (tx) => {
    await tx.execute(
      sql`select id from ${casePublications} where id = ${publicationId} for update`,
    );
    const [publication] = await tx
      .select({ authorId: casePublications.authorId, status: casePublications.status })
      .from(casePublications)
      .where(eq(casePublications.id, publicationId));
    if (
      !publication ||
      publication.status !== "active" ||
      publication.authorId === lawyer.id
    ) {
      return { error: "Esta publicação não está disponível." };
    }

    const [existing] = await tx
      .select({ id: conversations.id })
      .from(conversations)
      .where(
        and(
          eq(conversations.publicationId, publicationId),
          eq(conversations.lawyerId, lawyer.id),
        ),
      );
    // Já participou: devolve a conversa, sem reenviar nem debitar.
    if (existing) return { id: existing.id, resumed: true };

    const [{ occupied }] = await tx
      .select({ occupied: sql<number>`count(*)` })
      .from(conversations)
      .where(eq(conversations.publicationId, publicationId));
    if (Number(occupied) >= MAX_CONTACTS) {
      return { error: "Limite de contatos atingido." };
    }

    const [me] = await tx
      .select({ credits: user.credits })
      .from(user)
      .where(eq(user.id, lawyer.id));
    if (me.credits < 1) {
      return { error: "Você não tem créditos de teste disponíveis." };
    }

    const [conversation] = await tx
      .insert(conversations)
      .values({
        publicationId,
        lawyerId: lawyer.id,
        status: "open",
        credit: "spent",
        lastSenderId: lawyer.id,
      })
      .returning({ id: conversations.id });
    await tx
      .update(user)
      .set({ credits: sql`${user.credits} - 1` })
      .where(eq(user.id, lawyer.id));

    await tx.insert(messages).values({
      conversationId: conversation.id,
      senderId: lawyer.id,
      body: text.trim(),
    });
    return { id: conversation.id };
  });

  if ("error" in result) return result;
  if (!result.resumed) {
    const [publication] = await db
      .select({ authorId: casePublications.authorId })
      .from(casePublications)
      .where(eq(casePublications.id, publicationId));
    await notify(publication.authorId, "nova_conversa", result.id);
  }
  return result;
}

export async function reply(
  actor: Actor,
  conversationId: string,
  text: string,
): Promise<{ sent: true } | Failure> {
  const result: Failure | { otherId: string } = await db.transaction(async (tx) => {
    const [conversation] = await tx
      .select({
        lawyerId: conversations.lawyerId,
        status: conversations.status,
        authorId: casePublications.authorId,
      })
      .from(conversations)
      .innerJoin(
        casePublications,
        eq(conversations.publicationId, casePublications.id),
      )
      .where(eq(conversations.id, conversationId));
    if (!conversation) return { error: "Conversa não encontrada." };
    const isAuthor = conversation.authorId === actor.id;
    if (!isAuthor && conversation.lawyerId !== actor.id) {
      return { error: "Conversa não encontrada." };
    }
    if (conversation.status === "ended") {
      return { error: "Esta conversa está encerrada." };
    }

    // Nas respostas privadas do advogado, bloqueia apenas promessa de resultado,
    // desconto e urgência (sem impedir conversa legítima sobre fatos ou honorários).
    if (!isAuthor) {
      const promotional = validateLawyerReply(text);
      if (!promotional.approved) {
        return { error: promotional.violations[0] ?? "Revise a mensagem." };
      }
    }

    await tx.insert(messages).values({
      conversationId,
      senderId: actor.id,
      body: text.trim(),
    });
    await tx
      .update(conversations)
      .set({
        lastMessageAt: new Date(),
        lastSenderId: actor.id,
      })
      .where(eq(conversations.id, conversationId));
    return { otherId: isAuthor ? conversation.lawyerId : conversation.authorId };
  });

  if ("otherId" in result) {
    await notify(result.otherId, "nova_mensagem", conversationId);
    return { sent: true };
  }
  return result;
}

/** Encerrar conversa: vira somente leitura para os dois, sem devolver crédito nem vaga. */
export async function endConversation(
  author: Actor,
  conversationId: string,
  farewell: string,
): Promise<{ ended: true } | Failure> {
  const result: Failure | { lawyerId: string } = await db.transaction(async (tx) => {
    const [conversation] = await tx
      .select({
        lawyerId: conversations.lawyerId,
        status: conversations.status,
        authorId: casePublications.authorId,
      })
      .from(conversations)
      .innerJoin(
        casePublications,
        eq(conversations.publicationId, casePublications.id),
      )
      .where(eq(conversations.id, conversationId));
    if (!conversation || conversation.authorId !== author.id) {
      return { error: "Conversa não encontrada." };
    }
    if (conversation.status === "ended") {
      return { error: "Esta conversa já está encerrada." };
    }

    await tx
      .update(conversations)
      .set({
        status: "ended",
        endedReason: "client_ended",
        endedAt: new Date(),
      })
      .where(eq(conversations.id, conversationId));
    const closing = farewell.trim();
    if (closing) {
      await tx.insert(messages).values({
        conversationId,
        senderId: author.id,
        body: closing,
      });
    }
    return { lawyerId: conversation.lawyerId };
  });

  if ("error" in result) return result;
  await notify(result.lawyerId, "conversa_encerrada", conversationId);
  return { ended: true };
}

/** Denúncia: preserva sigilo — o painel nunca lê o histórico completo. */
export async function reportConversation(
  actor: Actor,
  conversationId: string,
  reason: string,
) {
  const [conversation] = await db
    .select({
      lawyerId: conversations.lawyerId,
      authorId: casePublications.authorId,
    })
    .from(conversations)
    .innerJoin(
      casePublications,
      eq(conversations.publicationId, casePublications.id),
    )
    .where(eq(conversations.id, conversationId));
  if (
    !conversation ||
    (conversation.lawyerId !== actor.id && conversation.authorId !== actor.id)
  ) {
    return "Conversa não encontrada.";
  }
  await db.insert(conversationReports).values({
    conversationId,
    reporterId: actor.id,
    reason: reason.trim(),
  });
  return null;
}

const conversationSelect = {
  id: conversations.id,
  lawyerId: conversations.lawyerId,
  authorId: casePublications.authorId,
  status: conversations.status,
  endedReason: conversations.endedReason,
  lastMessageAt: conversations.lastMessageAt,
  area: casePublications.area,
  city: casePublications.city,
  uf: casePublications.uf,
  summary: casePublications.summary,
};

const firstName = (name: string) => name.trim().split(/\s+/)[0];

export async function listConversations(userId: string) {
  const rows = await db
    .select(conversationSelect)
    .from(conversations)
    .innerJoin(
      casePublications,
      eq(conversations.publicationId, casePublications.id),
    )
    .where(
      or(
        eq(conversations.lawyerId, userId),
        eq(casePublications.authorId, userId),
      ),
    )
    .orderBy(desc(conversations.lastMessageAt));

  const ids = [...new Set(rows.flatMap((row) => [row.lawyerId, row.authorId]))];
  const people = ids.length
    ? await db
        .select({
          id: user.id,
          name: user.name,
          oabNumber: user.oabNumber,
          oabUf: user.oabUf,
        })
        .from(user)
        .where(inArray(user.id, ids))
    : [];
  const personOf = new Map(people.map((person) => [person.id, person]));

  return rows.map((row) => {
    const asLawyer = row.lawyerId === userId;
    const other = personOf.get(asLawyer ? row.authorId : row.lawyerId);
    const otherName = other?.name ?? "";
    const otherOab =
      !asLawyer && other?.oabNumber && other?.oabUf
        ? `${other.oabNumber}/${other.oabUf}`
        : null;
    return {
      ...row,
      asLawyer,
      otherName: asLawyer ? firstName(otherName) : otherName,
      otherOab,
    };
  });
}

/** Só os dois participantes leem; nome completo e OAB do advogado são sempre exibidos (CED art. 44). */
export async function getConversation(viewerId: string, id: string) {
  const [row] = await db
    .select(conversationSelect)
    .from(conversations)
    .innerJoin(
      casePublications,
      eq(conversations.publicationId, casePublications.id),
    )
    .where(eq(conversations.id, id));
  if (!row || (row.lawyerId !== viewerId && row.authorId !== viewerId)) return null;

  const people = await db
    .select({
      id: user.id,
      name: user.name,
      oabNumber: user.oabNumber,
      oabUf: user.oabUf,
    })
    .from(user)
    .where(inArray(user.id, [row.lawyerId, row.authorId]));
  const asLawyer = row.lawyerId === viewerId;
  const other = people.find((person) =>
    asLawyer ? person.id === row.authorId : person.id === row.lawyerId,
  );

  const thread = await db
    .select({
      id: messages.id,
      senderId: messages.senderId,
      body: messages.body,
      createdAt: messages.createdAt,
    })
    .from(messages)
    .where(eq(messages.conversationId, id))
    .orderBy(asc(messages.createdAt), asc(messages.id));

  return {
    ...row,
    asLawyer,
    thread,
    other: {
      name: asLawyer ? firstName(other?.name ?? "") : (other?.name ?? ""),
      oab:
        !asLawyer && other?.oabNumber && other?.oabUf
          ? `${other.oabNumber}/${other.oabUf}`
          : null,
    },
  };
}
