import { redirect } from "next/navigation";
import { Feed } from "./_components/feed";
import { Site } from "./_components/site";
import { currentActor, isSuspended } from "@/modules/access/session";
import { sweep } from "@/modules/lifecycle";
import { listFeed } from "@/modules/publications";

export const instant = false;

type Search = { area?: string; city?: string; uf?: string };

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<Search>;
}) {
  const actor = await currentActor();
  if (actor?.role === "admin") redirect("/admin");
  if (actor && isSuspended(actor)) redirect("/suspenso");
  if (actor?.role === "client") redirect("/conversas");

  if (actor?.role === "lawyer") {
    if (actor.validationStatus !== "approved") redirect("/conta");
    await sweep();
    const { area = "", city = "", uf = "" } = await searchParams;
    const posts = await listFeed(actor.id, { area, city, uf });
    return (
      <Site>
        <Feed
          posts={posts}
          area={area}
          city={city}
          uf={uf}
          oabUf={actor.oabUf ?? ""}
          credits={actor.credits}
        />
      </Site>
    );
  }

  return (
    <Site>
      <main className="page" id="conteudo">
        <section className="hero">
          <p className="eyebrow">Fase de teste · acesso por convite</p>
          <h1>
            Uma dúvida jurídica, no máximo dois advogados, cada conversa em
            sigilo.
          </h1>
          <p className="lead">
            A pessoa publica um resumo curto, sem nomes nem documentos. Até dois
            advogados verificados podem iniciar conversa. Não há comentários,
            votos, ranking nem destaque pago.
          </p>
          <p className="actions">
            <a className="button button-primary" href="/entrar">
              Entrar
            </a>
            <a className="button" href="/como-funciona">
              Como funciona
            </a>
          </p>
        </section>

        <section className="pillars">
          <article>
            <h2>Prévia limitada</h2>
            <p>
              O advogado vê apenas área, cidade/UF e um resumo de até 300
              caracteres, sem identificadores nem documentos.
            </p>
          </article>
          <article>
            <h2>Conversa de um para um</h2>
            <p>
              Só a pessoa e aquele advogado leem a conversa, com nome completo e
              inscrição OAB visíveis. O segundo advogado vê apenas a contagem de
              vagas.
            </p>
          </article>
          <article>
            <h2>Sem intermediação da escolha</h2>
            <p>
              A conversa serve apenas para o contato inicial. As partes podem
              trocar canais diretos e seguir o atendimento e a contratação fora
              da plataforma, sem participação da JurisAdv.
            </p>
          </article>
          <article>
            <h2>Retenção curta e sigilo</h2>
            <p>
              As conversas ficam guardadas por até 90 dias (com aviso 15 dias
              antes da exclusão) e a moderação nunca lê o histórico completo.
            </p>
          </article>
        </section>

        <section className="notice">
          <h2>O que ainda não existe</h2>
          <p>
            Neste teste, a validação de CPF, telefone e OAB é manual e os
            créditos dos advogados são gratuitos e marcados como teste. Não há
            cobrança, não há caso real e nada aqui substitui parecer jurídico.
            A plataforma não presta orientação, não indica o “advogado certo” e
            não participa de honorários.
          </p>
        </section>
      </main>
    </Site>
  );
}
