import { notFound } from "next/navigation";
import { adminActor } from "@/modules/access/session";
import { getPostReport } from "@/modules/admin";
import { ActionForm } from "../../../../_components/form";
import { AdminShell } from "../../../_components/admin-shell";
import { julgarDenunciaPost } from "../../../../actions";

export const instant = false;

export default async function PostReportPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const admin = await adminActor();
  const report = await getPostReport(admin, (await params).id);
  if (!report) notFound();

  return (
    <AdminShell>
      <p className="eyebrow">Denúncia de publicação</p>
      <h1>
        {report.area} · {report.city}/{report.uf}
      </h1>
      <section className="post">
        <p className="post-summary">{report.summary}</p>
      </section>
      <dl className="facts">
        <dt>Motivo da denúncia</dt>
        <dd>{report.reason}</dd>
      </dl>
      <ActionForm action={julgarDenunciaPost} submit="Registrar decisão">
        <input type="hidden" name="id" value={report.id} />
        <label className="field">
          Decisão *
          <select name="decision" required defaultValue="">
            <option value="">Selecione</option>
            <option value="restored">Devolver ao feed</option>
            <option value="removed">Remover a publicação</option>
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
