import Link from "next/link";
import { POST_CITIES, splitCity } from "@/lib/city";
import { timeAgo } from "@/lib/format";
import { MAX_CONTACTS } from "@/lib/rules";
import { AREAS } from "@/lib/signup-options";
import type { listFeed } from "@/modules/publications";
import { ActionForm } from "./form";
import { denunciarPublicacao } from "../actions";

type Post = Awaited<ReturnType<typeof listFeed>>[number];

export function Feed({
  posts,
  area,
  city,
  uf,
  oabUf,
  credits,
}: {
  posts: Post[];
  area: string;
  city: string;
  uf: string;
  oabUf: string;
  credits: number;
}) {
  return (
    <main className="page" id="conteudo">
      <header className="page-head">
        <p className="eyebrow">Feed do advogado</p>
        <h1>Dúvidas recentes</h1>
        <p className="lead">
          Ordem cronológica, do mais novo ao mais antigo. Ver é grátis; iniciar
          conversa consome um dos seus créditos de teste. Você tem{" "}
          <strong>{credits}</strong>.
        </p>
      </header>

      <form className="filters" method="get" action="/">
        <label>
          Área
          <select name="area" defaultValue={area}>
            <option value="">Todas</option>
            {AREAS.filter((item) => item !== "Outra").map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </label>
        {oabUf && (
          <label>
            UF
            <select name="uf" defaultValue={uf}>
              <option value="">Todas</option>
              <option value={oabUf}>Minha Seccional ({oabUf})</option>
            </select>
          </label>
        )}
        <label>
          Cidade
          <select name="city" defaultValue={city}>
            <option value="">Todas</option>
            {POST_CITIES.map((item) => (
              <option key={item} value={splitCity(item).city}>
                {item}
              </option>
            ))}
          </select>
        </label>
        <button className="button" type="submit">
          Filtrar
        </button>
        {(area || city || uf) && (
          <Link className="button button-ghost" href="/">
            Limpar
          </Link>
        )}
      </form>

      {posts.length === 0 && (
        <p className="empty">Nenhuma publicação por aqui ainda.</p>
      )}

      <ul className="post-list">
        {posts.map((post) => {
          const used = Number(post.contacts);
          const left = MAX_CONTACTS - used;
          const full = left <= 0;
          const otherUf = !!oabUf && post.uf !== oabUf;
          return (
            <li key={post.id} className="post">
              <p className="post-meta">
                {post.area} · {post.city}/{post.uf} · {timeAgo(post.createdAt)}
                {otherUf && " · outra UF"}
              </p>
              <p className="post-summary">{post.summary}</p>
              {otherUf && !full && (
                <p className="hint">
                  Fora da sua Seccional ({oabUf}): atuação judicial acima de 5
                  causas/ano em outro estado exige inscrição suplementar
                  (Estatuto da OAB, art. 10, § 2º).
                </p>
              )}
              <div className="post-foot">
                <span className="slots">
                  {full
                    ? "Limite de contatos atingido"
                    : `${left} de ${MAX_CONTACTS} contatos disponíveis`}
                </span>
                {/* Lotou: sem botão, sem link, sem página de detalhe. */}
                {!full &&
                  (post.mine ? (
                    <Link className="button button-ghost" href="/conversas">
                      Você já iniciou conversa
                    </Link>
                  ) : (
                    <Link
                      className="button button-primary"
                      href={`/conversas/nova?publicacao=${post.id}`}
                    >
                      Iniciar conversa
                    </Link>
                  ))}
              </div>
              {!full && !post.mine && (
                <details className="disclosure">
                  <summary>Denunciar publicação</summary>
                  <ActionForm action={denunciarPublicacao} submit="Denunciar">
                    <input type="hidden" name="id" value={post.id} />
                    <label className="field">
                      Motivo
                      <textarea
                        name="reason"
                        rows={2}
                        minLength={5}
                        maxLength={500}
                        required
                      />
                    </label>
                  </ActionForm>
                </details>
              )}
            </li>
          );
        })}
      </ul>
    </main>
  );
}
