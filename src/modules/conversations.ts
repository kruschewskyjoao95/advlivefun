import { and, asc, desc, eq, sql } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/server/db";
import {
  casePublications,
  conversations,
  messages,
  user,
} from "@/server/db/schema";
import { findIdentifiers, identifierViolation } from "@/lib/compliance";
import { MAX_CONTACTS } from "./case-board";

const messageRule = z
  .string()
  .trim()
  .min(2, "Escreva a mensagem.")
  .max(2000, "A mensagem pode ter até 2.000 caracteres.");

export const startSchema = z.object({
  publicationId: z.uuid(),
  message: messageRule,
});

export const replySchema = z.object({ message: messageRule });

export function messageViolations(text: string) {
  return findIdentifiers(text).map((category) =>
    identifierViolation(category, "nas mensagens"),
  );
}

/** Abre a conversa e grava a primeira mensagem, respeitando o limite de 2. */
export async function startConversation(lawyerId: string, input: z.infer<typeof startSchema>) {
  return db.transaction(async (tx) => {
    await tx.execute(
      sql`select id from ${casePublications} where id = ${input.publicationId} for update`,
    );
    const [publication] = await tx
      .select({ authorId: casePublications.authorId })
      .from(casePublications)
      .where(eq(casePublications.id, input.publicationId));
    if (!publication || publication.authorId === lawyerId) return "forbidden" as const;

    const [{ count }] = await tx
      .select({ count: sql<number>`count(*)` })
      .from(conversations)
      .where(eq(conversations.publicationId, input.publicationId));
    const [existing] = await tx
      .select({ id: conversations.id })
      .from(conversations)
      .where(
        and(
          eq(conversations.publicationId, input.publicationId),
          eq(conversations.lawyerId, lawyerId),
        ),
      );
    if (!existing && Number(count) >= MAX_CONTACTS) return "full" as const;

    const conversation =
      existing ??
      (
        await tx
          .insert(conversations)
          .values({ publicationId: input.publicationId, lawyerId })
          .returning({ id: conversations.id })
      )[0];

    await tx.insert(messages).values({
      conversationId: conversation.id,
      senderId: lawyerId,
      body: input.message.trim(),
    });
    return conversation.id;
  });
}

export function canViewConversation(
  userId: string,
  conversation: { lawyerId: string; authorId: string },
) {
  return conversation.lawyerId === userId || conversation.authorId === userId;
}

const conversationSelect = {
  id: conversations.id,
  lawyerId: conversations.lawyerId,
  authorId: casePublications.authorId,
  publicationId: casePublications.id,
  area: casePublications.area,
  city: casePublications.city,
  summary: casePublications.summary,
  withName: user.name,
} as const;

export async function listConversations(userId: string) {
  return db
    .select(conversationSelect)
    .from(conversations)
    .innerJoin(casePublications, eq(conversations.publicationId, casePublications.id))
    .leftJoin(user, eq(user.id, sql`case when ${conversations.lawyerId} = ${userId} then ${casePublications.authorId} else ${conversations.lawyerId} end`))
    .where(
      sql`${conversations.lawyerId} = ${userId} or ${casePublications.authorId} = ${userId}`,
    )
    .orderBy(desc(conversations.createdAt));
}

export async function getConversation(userId: string, id: string) {
  const [row] = await db
    .select({ ...conversationSelect, withEmail: user.email })
    .from(conversations)
    .innerJoin(casePublications, eq(conversations.publicationId, casePublications.id))
    .leftJoin(user, eq(user.id, sql`case when ${conversations.lawyerId} = ${userId} then ${casePublications.authorId} else ${conversations.lawyerId} end`))
    .where(eq(conversations.id, id));
  if (!row || !canViewConversation(userId, row)) return null;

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
  return { ...row, withName: row.withName ?? row.withEmail, thread };
}

export async function sendMessage(userId: string, id: string, text: string) {
  const conversation = await getConversation(userId, id);
  if (!conversation) return false;

  await db.insert(messages).values({ conversationId: id, senderId: userId, body: text.trim() });
  return true;
}
