import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { MAX_CONTACTS } from "@/lib/rules";
import { activeActor } from "@/modules/access/session";
import { getFeedPost } from "@/modules/publications";
import { ActionForm } from "../../_components/form";
import { Site } from "../../_components/site";
import { iniciarConversa } from "../../actions";

export const metadata: Metadata = { title: "Iniciar conversa", robots: { index: false } };
export const instant = false;

export default async function NewConversationPage({
  searchParams,
}: {
  searchParams: Promise<{ publicacao?: string }>;
}) {
  const actor = await activeActor();
  if (actor.role !== "lawyer") redirect("/");

  const { publicacao } = await searchParams;
  const post = publicacao ? await getFeedPost(actor.id, publicacao) : null;
  if (!post || post.status !== "active" || post.mine) redirect("/");
  if (MAX_CONTACTS - Number(post.contacts) <= 0) redirect("/");
  const otherUf = !!actor.oabUf && post.uf !== actor.oabUf;

  return (
    <Site>
      <main className="page page-narrow" id="conteudo">
        <p className="eyebrow">Advogado(a)</p>
        <h1>Primeira mensagem</h1>
        <section className="post">
          <p className="post-meta">
            {post.area} · {post.city}/{post.uf}
          </p>
          <p className="post-summary">{post.summary}</p>
        </section>

        {otherUf && (
          <p className="notice">
            Esta publicação é de {post.uf}, fora da sua Seccional principal (
            {actor.oabUf}). Atuação judicial habitual acima de 5 causas/ano em
            outro estado exige inscrição suplementar (Estatuto da OAB, art. 10,
            § 2º).
          </p>
        )}

        <section className="notice">
          <h2>Antes de enviar</h2>
          <ul>
            <li>Apresente-se com sobriedade; seu nome completo e número da OAB serão exibidos ao destinatário.</li>
            <li>Sem preço, gratuidade, desconto, promessa de resultado ou linguagem promocional (Provimento 205/2021).</li>
            <li>A conversa serve para o contato inicial: você pode combinar livremente o atendimento fora da plataforma.</li>
            <li>
              Enviar a primeira mensagem consome 1 dos seus {actor.credits}{" "}
              créditos de teste em definitivo (estorno apenas manual em caso de
              spam, fraude ou identidade falsa).
            </li>
          </ul>
        </section>

        <ActionForm action={iniciarConversa} submit="Iniciar conversa">
          <input type="hidden" name="publicationId" value={post.id} />
          <label className="field">
            Mensagem *
            <textarea name="message" rows={6} minLength={2} maxLength={2000} required />
          </label>
        </ActionForm>
        <p>
          <Link href="/">Voltar ao feed</Link>
        </p>
      </main>
    </Site>
  );
}
