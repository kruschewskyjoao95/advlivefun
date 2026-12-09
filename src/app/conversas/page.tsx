import type { Metadata } from "next";
import Link from "next/link";
import { timeAgo } from "@/lib/format";
import { MAX_CONTACTS } from "@/lib/rules";
import { activeActor } from "@/modules/access/session";
import { listConversations } from "@/modules/conversations";
import { sweep } from "@/modules/lifecycle";
import { listOwnPublications } from "@/modules/publications";
import { ActionButton } from "../_components/form";
import { Site } from "../_components/site";
import { removerPublicacao } from "../actions";

export const metadata: Metadata = { title: "Conversas", robots: { index: false } };
export const instant = false;

const STATUS = {
  open: "Em andamento",
  ended: "Encerrada",
} as const;

export default async function ConversationsPage() {
  const actor = await activeActor();
  await sweep();
  const items = await listConversations(actor.id);
  const publications =
    actor.role === "client" ? await listOwnPublications(actor.id) : [];
  const visible = publications.filter((item) => item.status !== "removed");

  return (
    <Site>
      <main className="page" id="conteudo">
        <header className="page-head">
          <p className="eyebrow">
            {actor.role === "lawyer" ? "Advogado(a)" : "Pessoa"}
          </p>
          <h1>Conversas</h1>
          {actor.role === "lawyer" && (
            <p className="lead">
              Créditos de teste disponíveis: <strong>{actor.credits}</strong>. O
              crédito é consumido ao iniciar uma conversa.
            </p>
          )}
        </header>

        {actor.role === "client" && (
          <section className="section">
            <div className="section-head">
              <h2>Suas publicações</h2>
              <Link className="button button-primary" href="/publicar">
                Publicar dúvida
              </Link>
            </div>
            {visible.length === 0 && (
              <p className="empty">
                Você ainda não tem publicação. Publique uma dúvida para receber
                contatos.
              </p>
            )}
            <ul className="post-list">
              {visible.map((item) => {
                const left = MAX_CONTACTS - Number(item.contacts);
                return (
                  <li key={item.id} className="post">
                    <p className="post-meta">
                      {item.area} · {item.city}/{item.uf} · {timeAgo(item.createdAt)}
                      {item.status === "reported" && " · em revisão"}
                    </p>
                    <p className="post-summary">{item.summary}</p>
                    <div className="post-foot">
                      <span className="slots">
                        {left <= 0
                          ? "Limite de contatos atingido"
                          : `${left} de ${MAX_CONTACTS} contatos disponíveis`}
                      </span>
                      {item.status === "active" && Number(item.conversations) === 0 && (
                        <Link className="button" href={`/publicar?editar=${item.id}`}>
                          Editar
                        </Link>
                      )}
                      <ActionButton action={removerPublicacao} className="button button-ghost">
                        <input type="hidden" name="id" value={item.id} />
                        Remover do feed
                      </ActionButton>
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>
        )}

        <section className="section">
          <h2>Suas conversas</h2>
          {items.length === 0 && (
            <p className="empty">
              Nenhuma conversa ainda.{" "}
              {actor.role === "lawyer"
                ? "Inicie uma a partir do feed."
                : "Elas aparecem aqui quando um advogado iniciar contato."}
            </p>
          )}
          <ul className="post-list">
            {items.map((item) => (
              <li key={item.id} className="post">
                <p className="post-meta">
                  {item.area} · {item.city}/{item.uf} · {STATUS[item.status as keyof typeof STATUS] ?? item.status}
                </p>
                <p className="post-summary">{item.summary}</p>
                <div className="post-foot">
                  <span className="slots">
                    Com {item.otherName}
                    {item.otherOab && ` · OAB ${item.otherOab}`}
                  </span>
                  <Link className="button" href={`/conversas/${item.id}`}>
                    Abrir
                  </Link>
                </div>
              </li>
            ))}
          </ul>
        </section>
      </main>
    </Site>
  );
}
