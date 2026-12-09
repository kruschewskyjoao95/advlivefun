import { notFound } from "next/navigation";
import { adminActor } from "@/modules/access/session";
import { getValidation } from "@/modules/admin";
import { ActionForm } from "../../../_components/form";
import { AdminShell } from "../../_components/admin-shell";
import { julgarValidacao } from "../../../actions";

export const instant = false;

export default async function ValidationPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const admin = await adminActor();
  const target = await getValidation(admin, (await params).id);
  if (!target) notFound();

  return (
    <AdminShell>
      <p className="eyebrow">Validação</p>
      <h1>{target.name}</h1>
      <dl className="facts">
        <dt>E-mail</dt>
        <dd>{target.email}</dd>
        <dt>Perfil</dt>
        <dd>{target.role === "lawyer" ? "Advogado(a)" : "Pessoa"}</dd>
        <dt>CPF</dt>
        <dd>{target.cpf ?? "—"}</dd>
        <dt>Telefone</dt>
        <dd>{target.phone ?? "—"}</dd>
        {target.role === "lawyer" && (
          <>
            <dt>OAB</dt>
            <dd>
              {target.oabNumber}/{target.oabUf}
            </dd>
          </>
        )}
      </dl>
      <p className="hint">
        No teste, nada disso foi conferido em base externa: a aprovação é
        manual. A pessoa só recebe um aviso genérico se for reprovada.
      </p>
      <ActionForm action={julgarValidacao} submit="Registrar decisão">
        <input type="hidden" name="userId" value={target.id} />
        <label className="field">
          Decisão *
          <select name="decision" required defaultValue="">
            <option value="">Selecione</option>
            <option value="aprovar">Aprovar</option>
            <option value="reprovar">Reprovar</option>
          </select>
        </label>
        <label className="field">
          Motivo (interno) *
          <textarea name="reason" rows={2} minLength={5} required />
        </label>
      </ActionForm>
    </AdminShell>
  );
}
