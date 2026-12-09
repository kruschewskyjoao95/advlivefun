import { eq } from "drizzle-orm";
import { db } from "@/server/db";
import { notifications } from "@/server/db/schema";

// Nenhum aviso carrega conteúdo do caso, nome ou trecho (Q35).
const TEXT: Record<string, string> = {
  nova_conversa: "Você tem uma nova mensagem no JurisAdv.",
  nova_mensagem: "Você tem uma nova mensagem no JurisAdv.",
  lembrete: "Você tem uma mensagem aguardando resposta no JurisAdv.",
  conversa_encerrada: "Uma conversa sua foi encerrada no JurisAdv.",
  contato_liberado: "Você tem uma atualização no JurisAdv.",
  publicacao_em_revisao: "Sua publicação está em revisão.",
  suspensao: "Sua conta no JurisAdv está com acesso restrito.",
  aviso_exclusao: "Você tem um aviso importante na sua conta do JurisAdv.",
};

/** Idempotente por (pessoa, tipo, referência). */
export async function notify(userId: string, kind: keyof typeof TEXT, refId: string) {
  const inserted = await db
    .insert(notifications)
    .values({ userId, kind, refId })
    .onConflictDoNothing()
    .returning({ id: notifications.id });
  if (!inserted.length) return;

  // shortcut: sem provedor de e-mail no teste; só registra. Integrar depois do gate.
  // Sem e-mail no log: o roadmap proíbe dados pessoais em log.
  console.info("aviso_registrado", { kind, userId, texto: TEXT[kind] });
}

export async function listNotifications(userId: string) {
  return db
    .select()
    .from(notifications)
    .where(eq(notifications.userId, userId));
}
