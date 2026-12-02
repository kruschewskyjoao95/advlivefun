import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { PublicLayout } from "../_components/public-layout";
import { requireSession } from "@/modules/access/session";
import { listConversations } from "@/modules/conversations";

export const metadata: Metadata = { title: "Conversas", robots: { index: false } };
export const instant = false;

export default async function ConversationsPage() {
  const session = await requireSession();
  if (!session) redirect("/entrar");

  const items = await listConversations(session.user.id);
  const asLawyer = session.user.role === "lawyer";

  return (
    <PublicLayout>
      <main className="content-page wide" id="conteudo">
        <p className="eyebrow">Conversas</p>
        <h1>Suas conversas.</h1>

        {items.length === 0 && (
          <p>
            Nenhuma conversa ainda.{" "}
            {asLawyer ? (
              <Link href="/mural">Veja o mural para iniciar uma.</Link>
            ) : (
              <Link href="/publicar">Publique uma dúvida para receber contatos.</Link>
            )}
          </p>
        )}

        <ul className="card-grid">
          {items.map((item) => (
            <li key={item.id} className="profile-card">
              <p className="profile-label">
                {item.area} · {item.city}
              </p>
              <p>{item.summary}</p>
              <p className="disclosure">
                {asLawyer ? "Cliente" : "Advogado"}: {item.withName}
              </p>
              <Link className="button" href={`/conversas/${item.id}`}>
                Abrir conversa
              </Link>
            </li>
          ))}
        </ul>
      </main>
    </PublicLayout>
  );
}
