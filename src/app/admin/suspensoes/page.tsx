import { adminActor } from "@/modules/access/session";
import { activeSuspensions } from "@/modules/admin";
import { ActionForm } from "../../_components/form";
import { AdminShell } from "../_components/admin-shell";
import { levantarSuspensao, removerUsuario } from "../../actions";

export const instant = false;

export default async function SuspensionsPage() {
  // Antes da consulta: a leitura da sessão tira a rota do pré-render.
  await adminActor();
  const rows = await activeSuspensions();

  return (
    <AdminShell>
      <p className="eyebrow">Suspensões</p>
      <h1>Contas com acesso restrito</h1>
      {rows.length === 0 && <p className="empty">Nenhuma.</p>}
      <ul className="queue">
        {rows.map((row) => (
          <li key={row.id}>
            <span>
              {row.email} ·{" "}
              {row.removedAt
                ? "remoção definitiva"
                : `até ${row.suspendedUntil?.toLocaleString("pt-BR")}`}
            </span>
            <ActionForm action={levantarSuspensao} submit="Levantar suspensão">
              <input type="hidden" name="userId" value={row.id} />
              <label className="field">
                Motivo *
                <input name="reason" type="text" minLength={5} required />
              </label>
            </ActionForm>
            <ActionForm action={removerUsuario} submit="Remoção definitiva">
              <input type="hidden" name="userId" value={row.id} />
              <label className="field">
                Motivo *
                <input name="reason" type="text" minLength={5} required />
              </label>
            </ActionForm>
          </li>
        ))}
      </ul>
    </AdminShell>
  );
}
