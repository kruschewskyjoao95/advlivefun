import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { activeActor } from "@/modules/access/session";
import { getOwnPublication } from "@/modules/publications";
import { Site } from "../_components/site";
import { PublishForm } from "./publish-form";

export const metadata: Metadata = { title: "Publicar dúvida" };
export const instant = false;

export default async function PublishPage({
  searchParams,
}: {
  searchParams: Promise<{ editar?: string }>;
}) {
  const actor = await activeActor();
  if (actor.role !== "client") redirect("/");

  const { editar } = await searchParams;
  const editing = editar ? await getOwnPublication(actor.id, editar) : null;
  if (editar && (!editing || editing.status !== "active")) redirect("/conversas");
  if (editing && Number(editing.conversations) > 0) redirect("/conversas");

  return (
    <Site>
      <main className="page page-narrow" id="conteudo">
        <p className="eyebrow">Pessoa</p>
        <h1>{editing ? "Editar publicação" : "Publicar uma dúvida"}</h1>
        <p className="lead">
          Escreva um resumo curto, sem nomes, CPF, telefone, e-mail, número de
          processo ou link. Ele fica visível só para advogados aprovados, e até
          dois podem iniciar conversa com você.
        </p>
        <PublishForm editing={editing} />
        <p className="hint">
          Limites: até 2 publicações ativas, nunca duas da mesma área, e no
          máximo 2 a cada 30 dias. Depois do primeiro contato, o texto não pode
          mais ser editado.
        </p>
      </main>
    </Site>
  );
}
