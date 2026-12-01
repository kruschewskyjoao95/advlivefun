import type { Metadata } from "next";
import Link from "next/link";
import { PublicLayout } from "../_components/public-layout";

export const metadata: Metadata = {
  title: "Compliance",
};

export default function CompliancePage() {
  return (
    <PublicLayout>
      <main className="content-page" id="conteudo">
        <p className="eyebrow">Camada de compliance</p>
        <h1>Limites incorporados ao produto.</h1>
        <p>
          A fundação técnica da JurisAdv impede fluxos incompatíveis com
          publicidade profissional informativa, sigilo e autonomia
          contratual. Esta página é documentação de produto e não substitui
          parecer jurídico.
        </p>

        <h2>Publicidade</h2>
        <p>
          A apresentação pública deve ser sóbria e informativa, sem promessa
          de resultado, captação ativa, avaliação comercial, urgência
          artificial, destaque pago ou ranking. O mural proposto e seus
          textos comerciais dependem de análise jurídica específica antes do
          lançamento.
        </p>

        <h2>Sigilo e privacidade</h2>
        <p>
          O resumo público exige prévia e confirmação específica da pessoa.
          Não deve conter nomes, documentos ou dados identificáveis. Cada
          conversa é privada por participante e permanece separada das demais.
          Texto de conversa não entra em logs, analytics ou Stripe.
        </p>

        <h2>Limite de contatos</h2>
        <p>
          A proposta permite até duas conversas distintas por publicação. A
          ocupação da segunda vaga remove a possibilidade de ação sem retirar
          o cartão do mural. A implementação precisa garantir essa regra
          inclusive sob envios simultâneos, abas antigas e repetição de
          requisição.
        </p>

        <h2>Honorários</h2>
        <p>
          Advogado e cliente contratam diretamente. A plataforma cobrará
          somente a mensalidade própria para habilitar o início de contato. A
          JurisAdv não vende prioridade, não reserva publicações, não retém
          percentual, não faz repasse, não recebe depósito de honorários e não
          usa Connect para dividir receita profissional.
        </p>

        <h2>Correspondências internas</h2>
        <ul>
          <li>
            <strong>Publicação:</strong> prévia, confirmação de consentimento e
            resumo minimizado antes de entrar no mural.
          </li>
          <li>
            <strong>Contatos:</strong> duas vagas no máximo, transação
            atômica e isolamento entre conversas.
          </li>
          <li>
            <strong>Pagamentos:</strong> contrato de plataforma separado da
            contratação jurídica.
          </li>
          <li>
            <strong>Auditoria:</strong> eventos de consentimento, publicação e
            moderação sem duplicar o conteúdo protegido.
          </li>
        </ul>

        <h2>Fontes normativas oficiais</h2>
        <ul>
          <li>
            <a href="https://www.oab.org.br/Content/pdf/novo-ced.pdf">
              Código de Ética e Disciplina da OAB — arts. 39 a 45 e 48 a 54
            </a>
          </li>
          <li>
            <a href="https://www.oab.org.br/leisnormas/legislacao/provimentos/205-2021">
              Provimento nº 205/2021 — publicidade e informação da advocacia
            </a>
          </li>
          <li>
            <Link href="/privacidade">
              Política inicial de privacidade e minimização de dados
            </Link>
          </li>
        </ul>

        <div className="notice">
          <p>
            A mensalidade, o mural e a limitação a dois contatos precisam ser
            avaliados em conjunto. Controles técnicos não substituem parecer
            da assessoria jurídica, validação da OAB competente, DPO e
            responsável técnico por dados.
          </p>
        </div>
      </main>
    </PublicLayout>
  );
}
