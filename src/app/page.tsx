import Link from "next/link";
import { PublicLayout } from "./_components/public-layout";

const safeguards = [
  {
    number: "01",
    title: "Resumo sob controle",
    copy: "A pessoa revisa uma prévia e decide publicar somente um resumo sem nomes, documentos ou dados que identifiquem o caso.",
  },
  {
    number: "02",
    title: "Dois contatos no máximo",
    copy: "Cada publicação admite no máximo duas abordagens. Depois disso, permanece visível com a indicação de limite atingido, sem ação.",
  },
  {
    number: "03",
    title: "Conversas separadas",
    copy: "Cada advogado conversa apenas com a pessoa autora da publicação. Abrir um contato não formaliza contratação nem expõe a outra conversa.",
  },
];

const steps = [
  [
    "Publique",
    "Descreva a dúvida em poucas linhas, sem identificar pessoas ou processos.",
  ],
  [
    "Receba",
    "Até dois advogados verificados podem iniciar conversas independentes.",
  ],
  [
    "Decida",
    "Responda, compare ou encerre cada conversa sem obrigação de contratar.",
  ],
];

export default function Home() {
  return (
    <PublicLayout>
      <main id="conteudo">
        <section className="hero shell">
          <div className="hero-copy">
            <p className="eyebrow">Piloto em validação</p>
            <h1>
              Conte a dúvida.
              <br />
              <em>Escolha quem responde.</em>
            </h1>
            <p className="hero-lede">
              Uma proposta de mural privado para publicar um resumo jurídico e
              receber o contato de, no máximo, dois advogados verificados.
            </p>
            <div className="hero-actions">
              <Link className="button button-primary" href="/cadastro">
                Quero participar do piloto
              </Link>
              <Link className="text-link" href="/como-funciona">
                Ver como funciona <span aria-hidden="true">↗</span>
              </Link>
            </div>
            <p className="disclosure">
              Fluxo sujeito a revisão jurídica antes de receber casos reais. A
              mensalidade proposta remunera o início de contato e não compra
              preferência, indicação ou resultado.
            </p>
          </div>

          <div className="hero-visual">
            <div className="visual-header">
              <span>Prévia do mural</span>
              <span aria-hidden="true">↗</span>
            </div>
            {/* O roadmap só permite estados abstratos até a validação: sem narrativa jurídica ou dado pessoal inventado. */}
            <article className="profile-card">
              <div className="profile-top">
                <span className="verified">Resumo autorizado</span>
              </div>
              <p className="profile-label">Área · UF</p>
              <h2>Duas vagas</h2>
              <p className="profile-bio">
                Resumo minimizado, sem nomes, documentos ou dados que
                identifiquem pessoas ou processos.
              </p>
              <dl>
                <div>
                  <dt>Estado</dt>
                  <dd>2 contatos disponíveis</dd>
                </div>
                <div>
                  <dt>Após um contato</dt>
                  <dd>1 contato disponível</dd>
                </div>
                <div>
                  <dt>Após dois contatos</dt>
                  <dd>Limite de contatos atingido</dd>
                </div>
              </dl>
              <p className="private-note">
                <span aria-hidden="true">●</span> Conversas privadas e separadas
              </p>
            </article>
          </div>
        </section>

        <section className="process shell" aria-labelledby="process-title">
          <div className="process-intro">
            <p className="eyebrow">Um fluxo simples</p>
            <h2 id="process-title">Poucos contatos. Decisão com a pessoa.</h2>
          </div>
          <ol className="process-list">
            {steps.map(([title, copy], index) => (
              <li key={title}>
                <span aria-hidden="true">0{index + 1}</span>
                <h3>{title}</h3>
                <p>{copy}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="trust-band" aria-labelledby="trust-title">
          <div className="shell">
            <p className="eyebrow" id="trust-title">
              Limites visíveis desde a primeira tela
            </p>
            <div className="trust-grid">
              {safeguards.map((item) => (
                <article key={item.number}>
                  <span>{item.number}</span>
                  <h2>{item.title}</h2>
                  <p>{item.copy}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="closing shell">
          <div>
            <p className="eyebrow">Construída para o exercício responsável</p>
            <h2>
              Um mural para organizar o primeiro contato,
              <br />
              sem vender prioridade ou decisão.
            </h2>
          </div>
          <Link className="button button-light" href="/compliance">
            Conhecer os limites de produto
          </Link>
        </section>
      </main>
    </PublicLayout>
  );
}
