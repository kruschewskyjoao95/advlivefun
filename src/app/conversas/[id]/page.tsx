import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { formatDate } from "@/lib/format";
import { FAREWELL_DEFAULT, RETENTION_DAYS } from "@/lib/rules";
import { activeActor } from "@/modules/access/session";
import { getConversation } from "@/modules/conversations";
import { ActionForm } from "../../_components/form";
import { Site } from "../../_components/site";
import { denunciarConversa, encerrarConversa, responder } from "../../actions";

export const metadata: Metadata = { title: "Conversa", robots: { index: false } };
export const instant = false;

export default async function ConversationPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const actor = await activeActor();
  const conversation = await getConversation(actor.id, (await params).id);
  if (!conversation) notFound();

  const { asLawyer, other, thread, status } = conversation;
  const ended = status === "ended";
  const id = conversation.id;

  return (
    <Site>
      <main className="page page-narrow" id="conteudo">
        <p className="eyebrow">
          Conversa com {other.name}
          {other.oab && ` · OAB ${other.oab}`}
        </p>
        <h1>
          {conversation.area} · {conversation.city}/{conversation.uf}
        </h1>
        <p className="post-summary">{conversation.summary}</p>

        {ended ? (
          <p className="notice">
            Conversa encerrada. O histórico fica disponível por até{" "}
            {RETENTION_DAYS} dias após a última mensagem.
          </p>
        ) : (
          <p className="notice">
            Este espaço é apenas para o contato inicial. Para preservar o sigilo
            profissional, detalhes sensíveis, documentos e eventual contratação
            devem seguir diretamente fora da plataforma — vocês podem trocar
            telefone, WhatsApp ou e-mail livremente aqui.
          </p>
        )}

        <ol className="chat" aria-label="Mensagens">
          {thread.map((message) => (
            <li key={message.id} data-mine={message.senderId === actor.id}>
              <p className="chat-meta">
                {message.senderId === actor.id ? "Você" : other.name} ·{" "}
                {formatDate(message.createdAt)}
              </p>
              <p>{message.body}</p>
            </li>
          ))}
        </ol>

        {!ended && (
          <>
            <ActionForm action={responder} submit="Enviar">
              <input type="hidden" name="id" value={id} />
              <label className="field">
                Mensagem *
                <textarea name="message" rows={3} minLength={2} maxLength={2000} required />
              </label>
              {asLawyer && (
                <p className="hint">
                  Sem promessa de resultado, desconto ou urgência comercial
                  (Provimento 205/2021).
                </p>
              )}
            </ActionForm>

            {!asLawyer && (
              <details className="disclosure">
                <summary>Encerrar esta conversa</summary>
                <p>
                  A conversa vira somente leitura para os dois. Encerrar não
                  gera punição ao profissional nem exige contratação.
                </p>
                <ActionForm action={encerrarConversa} submit="Encerrar conversa">
                  <input type="hidden" name="id" value={id} />
                  <label className="field">
                    Mensagem de despedida
                    <textarea
                      name="farewell"
                      rows={3}
                      maxLength={500}
                      defaultValue={FAREWELL_DEFAULT}
                    />
                  </label>
                </ActionForm>
              </details>
            )}
          </>
        )}

        <details className="disclosure">
          <summary>Denunciar esta conversa</summary>
          <p>
            Para preservar o sigilo profissional, a moderação nunca lê o
            histórico completo da conversa: em denúncia da pessoa autora, analisa
            apenas a primeira abordagem do advogado; em denúncia do advogado,
            analisa apenas metadados e o motivo informado.
          </p>
          <ActionForm action={denunciarConversa} submit="Denunciar">
            <input type="hidden" name="id" value={id} />
            <label className="field">
              Motivo *
              <textarea name="reason" rows={2} minLength={5} maxLength={500} required />
            </label>
          </ActionForm>
        </details>

        <p>
          <Link href="/conversas">Voltar para conversas</Link>
        </p>
      </main>
    </Site>
  );
}
