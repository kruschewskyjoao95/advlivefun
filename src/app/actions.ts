"use server";

import { eq } from "drizzle-orm";
import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { auth } from "@/infra/auth/auth";
import {
  FAREWELL_DEFAULT,
  isValidCpf,
  isValidOab,
  isValidPhone,
  onlyDigits,
} from "@/lib/rules";
import {
  activeActor,
  adminActor,
  currentActor,
  type Actor,
} from "@/modules/access/session";
import * as admin from "@/modules/admin";
import {
  endConversation,
  messageSchema,
  reply,
  reportConversation,
  startConversation,
} from "@/modules/conversations";
import {
  editPublication,
  publish,
  removePublication,
  reportPublication,
  validatePublication,
} from "@/modules/publications";
import { db } from "@/server/db";
import { casePublications, session, user } from "@/server/db/schema";

export type ActionState = { message: string };

const text = (formData: FormData, field: string) =>
  String(formData.get(field) ?? "");

/** ID de conta (Better Auth usa texto); null se vazio ou grande demais. */
const idOf = (formData: FormData, field = "id") => {
  const id = text(formData, field).trim();
  return id.length > 0 && id.length <= 64 ? id : null;
};

/** ID de publicação, conversa, denúncia ou punição: precisa ser UUID. */
const uuidOf = (formData: FormData, field = "id") => {
  const id = idOf(formData, field);
  return id && z.uuid().safeParse(id).success ? id : null;
};

const client = (actor: Actor) =>
  actor.role === "client" ? null : "Só contas de cliente podem fazer isso.";

const lawyer = (actor: Actor) =>
  actor.role === "lawyer" ? null : "Só contas de advogado podem fazer isso.";

// ---------------------------------------------------------------- acesso

const loginSchema = z.object({
  email: z.email("Informe um e-mail válido."),
  password: z.string().min(1, "Informe sua senha."),
});

export async function entrar(_: ActionState, formData: FormData) {
  const parsed = loginSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { message: parsed.error.issues[0].message };
  try {
    await auth.api.signInEmail({ body: parsed.data, headers: await headers() });
  } catch {
    return { message: "E-mail ou senha incorretos." };
  }
  redirect("/");
}

const signupSchema = z.object({
  invite: z.string().trim().min(1, "Informe o código de convite."),
  name: z.string().trim().min(2, "Informe seu nome.").max(120),
  email: z.email("Informe um e-mail válido.").max(254),
  password: z.string().min(8, "A senha precisa ter pelo menos 8 caracteres."),
  role: z.enum(["client", "lawyer"], "Escolha como vai usar o JurisAdv."),
  cpf: z.string().refine(isValidCpf, "CPF inválido."),
  phone: z.string().refine(isValidPhone, "Telefone inválido. Informe com DDD."),
  oabNumber: z.string().optional(),
  oabUf: z.string().optional(),
});

/** Cadastro fechado a convidados (Q37); os dois lados entram validados (Q14). */
export async function criarConta(_: ActionState, formData: FormData) {
  const invite = process.env.CONVITE_TESTE;
  if (!invite) return { message: "Cadastro fechado: nenhum convite configurado." };

  const parsed = signupSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { message: parsed.error.issues[0].message };
  const data = parsed.data;
  if (data.invite !== invite) return { message: "Código de convite inválido." };
  if (
    data.role === "lawyer" &&
    !isValidOab(data.oabNumber ?? "", data.oabUf ?? "")
  ) {
    return { message: "Informe número e UF da inscrição na OAB." };
  }

  let created;
  try {
    created = await auth.api.signUpEmail({
      body: { name: data.name, email: data.email, password: data.password },
      headers: await headers(),
    });
  } catch {
    return { message: "Não foi possível criar a conta. O e-mail já pode estar em uso." };
  }
  await db
    .update(user)
    .set({
      role: data.role,
      cpf: onlyDigits(data.cpf),
      phone: onlyDigits(data.phone),
      oabNumber: data.role === "lawyer" ? onlyDigits(data.oabNumber ?? "") : null,
      oabUf: data.role === "lawyer" ? (data.oabUf ?? null) : null,
    })
    .where(eq(user.id, created.user.id));
  redirect("/conta");
}

export async function sair() {
  await auth.api.signOut({ headers: await headers() });
  redirect("/");
}

/** Reenvia os dados para nova análise depois de uma reprova. */
export async function reenviarValidacao(_: ActionState, formData: FormData) {
  const actor = await currentActor();
  if (!actor) redirect("/entrar");
  const cpf = text(formData, "cpf");
  const phone = text(formData, "phone");
  const oabNumber = text(formData, "oabNumber");
  const oabUf = text(formData, "oabUf");
  if (!isValidCpf(cpf)) return { message: "CPF inválido." };
  if (!isValidPhone(phone)) return { message: "Telefone inválido. Informe com DDD." };
  if (actor.role === "lawyer" && !isValidOab(oabNumber, oabUf)) {
    return { message: "Informe número e UF da inscrição na OAB." };
  }
  await db
    .update(user)
    .set({
      cpf: onlyDigits(cpf),
      phone: onlyDigits(phone),
      oabNumber: actor.role === "lawyer" ? onlyDigits(oabNumber) : null,
      oabUf: actor.role === "lawyer" ? oabUf : null,
      validationStatus: "pending",
    })
    .where(eq(user.id, actor.id));
  revalidatePath("/conta");
  return { message: "Dados reenviados para análise." };
}

/**
 * Encerrar a conta: dados de exibição somem, publicações saem do feed e as
 * conversas seguem guardadas pelo prazo de prova (Q36).
 */
export async function encerrarConta(formData: FormData) {
  const actor = await activeActor();
  if (text(formData, "confirm") !== "ENCERRAR") return;

  await db.transaction(async (tx) => {
    await tx
      .update(user)
      .set({
        name: "Conta encerrada",
        email: `encerrada-${actor.id}@invalid.local`,
        cpf: null,
        phone: null,
        oabNumber: null,
        oabUf: null,
        credits: 0,
        removedAt: new Date(),
      })
      .where(eq(user.id, actor.id));
    await tx
      .update(casePublications)
      .set({
        status: "removed",
        summary: "Publicação removida.",
        removedAt: new Date(),
      })
      .where(eq(casePublications.authorId, actor.id));
    await tx.delete(session).where(eq(session.userId, actor.id));
  });
  redirect("/");
}

// ----------------------------------------------------------- publicações

export async function publicar(_: ActionState, formData: FormData) {
  const actor = await activeActor();
  const denied = client(actor);
  if (denied) return { message: denied };

  const { data, error } = validatePublication(Object.fromEntries(formData));
  if (error || !data) return { message: error ?? "Revise o formulário." };
  const blocked = await publish(actor.id, data);
  if (blocked) return { message: blocked };
  redirect("/conversas");
}

export async function editarPublicacao(_: ActionState, formData: FormData) {
  const actor = await activeActor();
  const id = uuidOf(formData);
  if (!id) return { message: "Publicação inválida." };

  const { data, error } = validatePublication(Object.fromEntries(formData));
  if (error || !data) return { message: error ?? "Revise o formulário." };
  const blocked = await editPublication(actor.id, id, data);
  if (blocked) return { message: blocked };
  redirect("/conversas");
}

export async function removerPublicacao(formData: FormData) {
  const actor = await activeActor();
  const id = uuidOf(formData);
  if (!id) return;
  await removePublication(actor.id, id);
  redirect("/conversas");
}

export async function denunciarPublicacao(_: ActionState, formData: FormData) {
  const actor = await activeActor();
  const denied = lawyer(actor);
  if (denied) return { message: denied };
  const id = uuidOf(formData);
  const reason = text(formData, "reason").trim();
  if (!id || reason.length < 5) {
    return { message: "Descreva o motivo da denúncia." };
  }
  const blocked = await reportPublication(actor.id, id, reason);
  if (blocked) return { message: blocked };
  revalidatePath("/");
  return { message: "Denúncia registrada. A publicação saiu do feed até a revisão." };
}

// ------------------------------------------------------------- conversas

export async function iniciarConversa(_: ActionState, formData: FormData) {
  const actor = await activeActor();
  const denied = lawyer(actor);
  if (denied) return { message: denied };
  const publicationId = uuidOf(formData, "publicationId");
  const message = messageSchema.safeParse(text(formData, "message"));
  if (!publicationId || !message.success) {
    return { message: message.success ? "Publicação inválida." : message.error.issues[0].message };
  }

  const result = await startConversation(actor, publicationId, message.data);
  if ("error" in result) return { message: result.error };
  redirect(`/conversas/${result.id}`);
}

export async function responder(_: ActionState, formData: FormData) {
  const actor = await activeActor();
  const id = uuidOf(formData);
  const message = messageSchema.safeParse(text(formData, "message"));
  if (!id || !message.success) {
    return { message: message.success ? "Conversa inválida." : message.error.issues[0].message };
  }

  const result = await reply(actor, id, message.data);
  if ("error" in result) return { message: result.error };
  revalidatePath(`/conversas/${id}`);
  return { message: "" };
}

export async function encerrarConversa(_: ActionState, formData: FormData) {
  const actor = await activeActor();
  const id = uuidOf(formData);
  if (!id) return { message: "Conversa inválida." };
  const farewell = text(formData, "farewell").trim() || FAREWELL_DEFAULT;

  const result = await endConversation(actor, id, farewell);
  if ("error" in result) return { message: result.error };
  revalidatePath(`/conversas/${id}`);
  return { message: "Conversa encerrada." };
}

export async function denunciarConversa(_: ActionState, formData: FormData) {
  const actor = await activeActor();
  const id = uuidOf(formData);
  const reason = text(formData, "reason").trim();
  if (!id || reason.length < 5) {
    return { message: "Descreva o motivo da denúncia." };
  }
  const blocked = await reportConversation(actor, id, reason);
  if (blocked) return { message: blocked };
  return { message: "Denúncia registrada para revisão." };
}

// ----------------------------------------------------------------- painel

export async function julgarValidacao(_: ActionState, formData: FormData) {
  const actor = await adminActor();
  const id = idOf(formData, "userId");
  if (!id) return { message: "Conta inválida." };
  const blocked = await admin.decideValidation(
    actor,
    id,
    text(formData, "decision") === "aprovar",
    text(formData, "reason"),
  );
  if (blocked) return { message: blocked };
  redirect("/admin");
}

export async function julgarDenunciaPost(_: ActionState, formData: FormData) {
  const actor = await adminActor();
  const id = uuidOf(formData);
  if (!id) return { message: "Denúncia inválida." };
  const decision = text(formData, "decision");
  if (decision !== "restored" && decision !== "removed") {
    return { message: "Escolha a decisão." };
  }
  const blocked = await admin.decidePostReport(actor, id, decision, text(formData, "reason"));
  if (blocked) return { message: blocked };
  redirect("/admin");
}

export async function julgarDenunciaConversa(_: ActionState, formData: FormData) {
  const actor = await adminActor();
  const id = uuidOf(formData);
  if (!id) return { message: "Denúncia inválida." };
  const decision = text(formData, "decision");
  if (decision !== "closed" && decision !== "dismissed") {
    return { message: "Escolha a decisão." };
  }
  const blocked = await admin.decideConversationReport(
    actor,
    id,
    decision,
    text(formData, "reason"),
  );
  if (blocked) return { message: blocked };
  redirect("/admin");
}

export async function definirLegalHold(_: ActionState, formData: FormData) {
  const actor = await adminActor();
  const id = uuidOf(formData, "conversationId");
  const decision = text(formData, "decision");
  if (!id || (decision !== "hold" && decision !== "release")) {
    return { message: "Escolha a decisão." };
  }
  const blocked = await admin.setLegalHold(
    actor,
    id,
    decision === "hold",
    text(formData, "reason"),
  );
  if (blocked) return { message: blocked };
  revalidatePath("/admin");
  return { message: decision === "hold" ? "Prazo travado." : "Prazo liberado." };
}

export async function levantarSuspensao(_: ActionState, formData: FormData) {
  const actor = await adminActor();
  const id = idOf(formData, "userId");
  if (!id) return { message: "Conta inválida." };
  const blocked = await admin.liftSuspension(actor, id, text(formData, "reason"));
  if (blocked) return { message: blocked };
  revalidatePath("/admin");
  return { message: "Suspensão levantada." };
}

export async function removerUsuario(_: ActionState, formData: FormData) {
  const actor = await adminActor();
  const id = idOf(formData, "userId");
  if (!id) return { message: "Conta inválida." };
  const blocked = await admin.removeUser(actor, id, text(formData, "reason"));
  if (blocked) return { message: blocked };
  revalidatePath("/admin");
  return { message: "Remoção definitiva aplicada." };
}

export async function ajustarCreditos(_: ActionState, formData: FormData) {
  const actor = await adminActor();
  const id = idOf(formData, "userId");
  const delta = Number(text(formData, "delta"));
  if (!id) return { message: "Conta inválida." };
  const blocked = await admin.adjustCredits(actor, id, delta, text(formData, "reason"));
  if (blocked) return { message: blocked };
  revalidatePath("/admin");
  return { message: "Créditos ajustados." };
}
