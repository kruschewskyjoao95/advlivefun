import { notFound } from "next/navigation";
import { formatDate } from "@/lib/format";
import { adminActor } from "@/modules/access/session";
import { getReportedConversation } from "@/modules/admin";
import { ActionForm } from "../../../../_components/form";
import { AdminShell } from "../../../_components/admin-shell";
import { definirLegalHold, julgarDenunciaConversa } from "../../../../actions";

export const instant = false;

export default async function ConversationReportPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const admin = await adminActor();
  const data = await getReportedConversation(admin, (await params).id);
  if (!data) notFound();

  return (
    <AdminShell>
      <p className="eyebrow">Denúncia de conversa</p>
      <h1>
        {data.report.area} · {data.report.city}/{data.report.uf}
      </h1>
      <dl className="facts">
        <dt>Origem da denúncia</dt>
        <dd>{data.reportedByClient ? "Pessoa autora" : "Advogado(a)"}</dd>
        <dt>Motivo da denúncia</dt>
        <dd>{data.report.reason}</dd>
        <dt>Legal hold</dt>
        <dd>{data.report.legalHold ? "Ativo" : "Não"}</dd>
      </dl>

      {data.reportedByClient && data.firstApproach ? (
        <section className="section">
          <h2>Primeira abordagem do advogado</h2>
          <p className="hint">
            Por sigilo profissional (CED arts. 35–37), o painel exibe apenas a
            primeira mensagem do advogado quando denunciada pela pessoa autora —
            nunca as trocas subsequentes. O acesso ficou registrado na auditoria.
          </p>
          <ol className="chat">
            <li>
              <p className="chat-meta">{formatDate(data.firstApproach.createdAt)}</p>
              <p>{data.firstApproach.body}</p>
            </li>
          </ol>
        </section>
      ) : (
        <p className="hint">
          Por sigilo profissional (CED arts. 35–37), o painel não exibe o
          conteúdo da conversa em denúncias feitas pelo advogado — apenas
          metadados e o motivo informado. O acesso ficou registrado na auditoria.
        </p>
      )}

      <section className="section">
        <h2>Prazo de guarda</h2>
        <p className="hint">
          Ordem judicial ou investigação ativa travam o apagamento automático
          desta conversa. Toda alteração exige motivo e fica na auditoria.
        </p>
        <ActionForm action={definirLegalHold} submit="Aplicar">
          <input
            type="hidden"
            name="conversationId"
            value={data.report.conversationId}
          />
          <label className="field">
            Decisão *
            <select name="decision" required defaultValue="">
              <option value="">Selecione</option>
              <option value="hold">Travar o prazo (legal hold)</option>
              <option value="release">Liberar o prazo</option>
            </select>
          </label>
          <label className="field">
            Motivo *
            <textarea name="reason" rows={2} minLength={5} required />
          </label>
        </ActionForm>
      </section>

      <ActionForm action={julgarDenunciaConversa} submit="Registrar decisão">
        <input type="hidden" name="id" value={data.report.id} />
        <label className="field">
          Decisão *
          <select name="decision" required defaultValue="">
            <option value="">Selecione</option>
            <option value="closed">Encerrar a conversa</option>
            <option value="dismissed">Arquivar sem ação</option>
          </select>
        </label>
        <label className="field">
          Motivo *
          <textarea name="reason" rows={2} minLength={5} required />
        </label>
      </ActionForm>
    </AdminShell>
  );
}
