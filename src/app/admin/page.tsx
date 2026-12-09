import type { Metadata } from "next";
import Link from "next/link";
import { formatDate } from "@/lib/format";
import {
  activeSuspensions,
  pendingConversationReports,
  pendingPostReports,
  pendingValidations,
  queueCounts,
} from "@/modules/admin";
import { adminActor } from "@/modules/access/session";
import { sweep } from "@/modules/lifecycle";
import { AdminShell } from "./_components/admin-shell";

export const metadata: Metadata = { title: "Painel", robots: { index: false } };
export const instant = false;

export default async function AdminPage() {
  // Antes do sweep: a leitura da sessão tira a rota do pré-render.
  await adminActor();
  await sweep();
  const [counts, validations, posts, chats, suspensions] =
    await Promise.all([
      queueCounts(),
      pendingValidations(),
      pendingPostReports(),
      pendingConversationReports(),
      activeSuspensions(),
    ]);

  return (
    <AdminShell>
      <p className="eyebrow">Fila de pendências</p>
      <h1>O que precisa de decisão</h1>

      <ul className="stats">
        <li>
          <strong>{counts.validations}</strong> validações
        </li>
        <li>
          <strong>{counts.posts}</strong> denúncias de post
        </li>
        <li>
          <strong>{counts.chats}</strong> denúncias de conversa
        </li>
        <li>
          <strong>{counts.suspensions}</strong> suspensões ativas
        </li>
      </ul>

      <section className="section">
        <h2>Validações aguardando aprovação</h2>
        {validations.length === 0 ? (
          <p className="empty">Nada na fila.</p>
        ) : (
          <ul className="queue">
            {validations.map((item) => (
              <li key={item.id}>
                <span>
                  {item.name} · {item.email} · {item.role === "lawyer" ? "advogado(a)" : "pessoa"}
                </span>
                <Link className="button" href={`/admin/validacoes/${item.id}`}>
                  Analisar
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="section">
        <h2>Denúncias de publicação</h2>
        {posts.length === 0 ? (
          <p className="empty">Nada na fila.</p>
        ) : (
          <ul className="queue">
            {posts.map((item) => (
              <li key={item.id}>
                <span>
                  {item.area} · {item.city} · {formatDate(item.createdAt)}
                </span>
                <Link className="button" href={`/admin/denuncias/post/${item.id}`}>
                  Julgar
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="section">
        <h2>Denúncias de conversa</h2>
        {chats.length === 0 ? (
          <p className="empty">Nada na fila.</p>
        ) : (
          <ul className="queue">
            {chats.map((item) => (
              <li key={item.id}>
                <span>
                  {item.area} · {item.city} · {formatDate(item.createdAt)}
                </span>
                <Link className="button" href={`/admin/denuncias/conversa/${item.id}`}>
                  Julgar
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="section">
        <h2>Suspensões ativas</h2>
        {suspensions.length === 0 ? (
          <p className="empty">Nenhuma.</p>
        ) : (
          <p>
            {suspensions.length} conta(s) com acesso restrito.{" "}
            <Link href="/admin/suspensoes">Gerenciar</Link>
          </p>
        )}
      </section>
    </AdminShell>
  );
}
