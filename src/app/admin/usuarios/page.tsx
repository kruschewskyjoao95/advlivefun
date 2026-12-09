import { findUser } from "@/modules/admin";
import { adminActor } from "@/modules/access/session";
import { ActionForm } from "../../_components/form";
import { AdminShell } from "../_components/admin-shell";
import { ajustarCreditos, levantarSuspensao } from "../../actions";

export const instant = false;

export default async function UsersPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const admin = await adminActor();
  const { q = "" } = await searchParams;
  const results = q.trim().length >= 3 ? await findUser(admin, q) : [];

  return (
    <AdminShell>
      <p className="eyebrow">Usuários</p>
      <h1>Busca por e-mail ou ID</h1>
      <p className="hint">
        A busca é para um caso concreto e todo acesso a dado pessoal fica
        registrado na auditoria.
      </p>
      <form className="filters" method="get" action="/admin/usuarios">
        <label>
          E-mail ou ID
          <input name="q" type="search" defaultValue={q} minLength={3} required />
        </label>
        <button className="button" type="submit">
          Buscar
        </button>
      </form>

      <ul className="queue">
        {results.map((row) => (
          <li key={row.id}>
            <span>
              {row.name} · {row.email} · {row.role ?? "sem perfil"} ·{" "}
              {row.validationStatus} · {row.credits} crédito(s)
              {row.removedAt
                ? " · removida"
                : row.suspendedUntil
                  ? ` · suspensa até ${row.suspendedUntil.toLocaleString("pt-BR")}`
                  : ""}
            </span>
            <ActionForm action={ajustarCreditos} submit="Ajustar créditos">
              <input type="hidden" name="userId" value={row.id} />
              <label className="field">
                Ajuste (positivo dá, negativo tira) *
                <input name="delta" type="number" required />
              </label>
              <label className="field">
                Motivo *
                <input name="reason" type="text" minLength={5} required />
              </label>
            </ActionForm>
            {(row.removedAt || row.suspendedUntil) && (
              <ActionForm action={levantarSuspensao} submit="Levantar suspensão">
                <input type="hidden" name="userId" value={row.id} />
                <label className="field">
                  Motivo *
                  <input name="reason" type="text" minLength={5} required />
                </label>
              </ActionForm>
            )}
          </li>
        ))}
      </ul>
    </AdminShell>
  );
}
