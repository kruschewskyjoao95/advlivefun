import type { Metadata } from "next";
import { PublicLayout } from "../_components/public-layout";

export const metadata: Metadata = {
  title: "Demonstração do mural",
  robots: { index: false },
};

const states = [
  {
    title: "Nenhum contato",
    card: "Área · UF · resumo autorizado · “2 contatos disponíveis”.",
    action: "Assinante redige uma primeira abordagem. Ver ou rascunhar não ocupa vaga nem saldo.",
    open: true,
  },
  {
    title: "Um contato",
    card: "O mesmo cartão, com “1 contato disponível”.",
    action: "Outro advogado pode iniciar uma conversa; quem já participou usa a própria caixa.",
    open: true,
  },
  {
    title: "Dois contatos",
    card: "O cartão permanece na ordem, com “Limite de contatos atingido”.",
    action: "Sem link, botão ou abertura por URL. Os participantes seguem nas conversas existentes.",
    open: false,
  },
  {
    title: "Publicação retirada",
    card: "O cartão sai do mural.",
    action: "URL salva deixa de abrir o caso; as conversas existentes seguem a própria retenção.",
    open: false,
  },
];

export default function BoardDemoPage() {
  return (
    <PublicLayout>
      <main className="content-page" id="conteudo">
        <p className="eyebrow">Demonstração abstrata</p>
        <h1>Os quatro estados do mural.</h1>
        <p>
          Esta página mostra só os estados previstos no roadmap. Não há casos,
          pessoas nem advogados reais ou inventados, e nenhum envio acontece
          aqui. O fluxo depende de revisão jurídica antes de existir.
        </p>

        <ol className="process-list">
          {states.map((state, index) => (
            <li key={state.title} data-state={state.title}>
              <span aria-hidden="true">0{index + 1}</span>
              <h3>{state.title}</h3>
              <div>
                <p>
                  <strong>Cartão:</strong> {state.card}
                  <br />
                  <strong>Ação:</strong> {state.action}
                </p>
                {state.open && (
                  <details>
                    <summary className="button button-primary">
                      Redigir primeira abordagem
                    </summary>
                    <p>
                      Protótipo: a abordagem consumiria um contato somente ao
                      criar a conversa. Nada é enviado.
                    </p>
                  </details>
                )}
              </div>
            </li>
          ))}
        </ol>

        <div className="notice">
          <p>
            Um advogado ocupa no máximo uma vaga por publicação. Encerrar a
            conversa não devolve a vaga, e retirar a publicação não apaga as
            conversas existentes.
          </p>
        </div>
      </main>
    </PublicLayout>
  );
}
