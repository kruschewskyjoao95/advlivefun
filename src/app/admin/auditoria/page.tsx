import { formatDate } from "@/lib/format";
import { adminActor } from "@/modules/access/session";
import { auditLog } from "@/modules/admin";
import { AdminShell } from "../_components/admin-shell";

export const instant = false;

export default async function AuditPage() {
  await adminActor();
  const events = await auditLog();

  return (
    <AdminShell>
      <p className="eyebrow">Auditoria</p>
      <h1>Acessos e decisões do painel</h1>
      <table className="table">
        <thead>
          <tr>
            <th>Data</th>
            <th>Admin</th>
            <th>Ação</th>
            <th>Alvo</th>
            <th>Motivo</th>
          </tr>
        </thead>
        <tbody>
          {events.map((event) => (
            <tr key={event.id}>
              <td>{formatDate(event.createdAt)}</td>
              <td>{event.actor}</td>
              <td>{event.action}</td>
              <td>
                {event.targetType} {event.targetId}
              </td>
              <td>{event.reason ?? "—"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </AdminShell>
  );
}
