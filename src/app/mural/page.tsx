import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { PublicLayout } from "../_components/public-layout";
import { requireRole } from "@/modules/access/session";
import { listPublications, MAX_CONTACTS } from "@/modules/case-board";
import { AREAS } from "@/lib/signup-options";

export const metadata: Metadata = { title: "Mural", robots: { index: false } };
export const instant = false;

type Search = { q?: string; area?: string };

export default async function BoardPage({
  searchParams,
}: {
  searchParams: Promise<Search>;
}) {
  const session = await requireRole("lawyer");
  if (!session) redirect("/entrar");

  const { q = "", area = "" } = await searchParams;
  const publications = await listPublications({ q, area });

  return (
    <PublicLayout>
      <main className="content-page wide" id="conteudo">
        <p className="eyebrow">Advogado</p>
        <h1>Mural de dúvidas.</h1>
        <p>
          Resumos publicados por clientes. Você pode iniciar uma conversa em
          cada um; cada publicação aceita até {MAX_CONTACTS} advogados.
        </p>

        <form className="form-shell" method="get" action="/mural">
          <div className="field">
            <label htmlFor="q">Buscar</label>
            <input
              id="q"
              name="q"
              type="search"
              defaultValue={q}
              placeholder="Palavras do resumo ou da cidade"
            />
          </div>
          <div className="field">
            <label htmlFor="area">Área</label>
            <select id="area" name="area" defaultValue={area}>
              <option value="">Todas</option>
              {AREAS.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>
          <button className="button button-primary" type="submit">
            Filtrar
          </button>
        </form>

        {publications.length === 0 && <p>Nenhuma publicação encontrada.</p>}

        <ul className="card-grid" aria-label="Publicações">
          {publications.map((item) => {
            const left = MAX_CONTACTS - Number(item.contacts);
            return (
              <li key={item.id} className="profile-card">
                <p className="profile-label">
                  {item.area} · {item.city}/{item.uf}
                </p>
                <p>{item.summary}</p>
                <p className="disclosure">
                  {left === 0
                    ? "Limite de contatos atingido"
                    : `${left} ${left === 1 ? "contato disponível" : "contatos disponíveis"}`}
                </p>
                {left > 0 && (
                  <Link
                    className="button button-primary"
                    href={`/conversas/nova?publicacao=${item.id}`}
                  >
                    Iniciar conversa
                  </Link>
                )}
              </li>
            );
          })}
        </ul>
      </main>
    </PublicLayout>
  );
}
