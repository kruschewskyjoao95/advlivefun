import type { Metadata } from "next";
import Link from "next/link";
import { Site } from "../_components/site";

export const metadata: Metadata = { title: "Compliance" };
export const instant = false;

export default function CompliancePage() {
  return (
    <Site>
      <main className="page page-narrow" id="conteudo">
        <p className="eyebrow">Camada de compliance</p>
        <h1>Limites incorporados ao produto.</h1>
        <p className="lead">
          As regras abaixo estão no código, não só no texto. Esta página é
          documentação de produto e não substitui parecer jurídico.
        </p>

        <h2>Publicidade e identificação</h2>
        <p>
          Sem promessa de resultado, consulta gratuita promocional, desconto,
          urgência artificial, destaque pago ou ranking. O feed é cronológico,
          com filtros neutros de área, UF e cidade. A primeira abordagem passa
          pela trava completa do Provimento 205/2021, e as respostas do
          advogado bloqueiam promessa de resultado, desconto e urgência sem
          impedir conversa legítima sobre fatos ou honorários. Nome completo e
          inscrição OAB/UF do advogado são sempre exibidos na conversa (CED,
          art. 44), e publicações fora da Seccional exibem aviso sobre inscrição
          suplementar (Estatuto, art. 10, § 2º).
        </p>

        <h2>Sigilo e retenção curta</h2>
        <p>
          Conversa de um para um apenas para contato inicial, sem comentários e
          sem votos. O segundo advogado vê apenas a contagem de vagas. Texto de
          conversa não entra em logs, o histórico expira em 90 dias e a
          moderação nunca lê o histórico completo (em denúncia da pessoa autora,
          vê apenas a primeira abordagem do advogado; em denúncia do advogado,
          apenas metadados).
        </p>

        <h2>Sem intermediação da escolha</h2>
        <p>
          A plataforma não gerencia disputa ou escolha entre advogados nem pune
          a troca de canais de contato no chat. Advogado e cliente seguem o
          atendimento e eventual contratação diretamente fora da plataforma.
        </p>

        <h2>Honorários</h2>
        <p>
          A JurisAdv não vende prioridade, não reserva publicações, não retém
          percentual, não faz repasse e não recebe honorários. Nesta fase não
          há cobrança nenhuma: os créditos dos advogados são de teste, consumidos
          ao iniciar conversa (estorno apenas manual em caso de spam ou fraude).
        </p>

        <h2>Fontes normativas oficiais</h2>
        <ul>
          <li>
            <a href="https://www.oab.org.br/Content/pdf/novo-ced.pdf">
              Código de Ética e Disciplina da OAB
            </a>
          </li>
          <li>
            <a href="https://www.oab.org.br/leisnormas/legislacao/provimentos/205-2021">
              Provimento nº 205/2021 — publicidade e informação da advocacia
            </a>
          </li>
          <li>
            <a href="https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm">
              Lei Geral de Proteção de Dados
            </a>
          </li>
          <li>
            <Link href="/privacidade">Política de privacidade</Link>
          </li>
        </ul>

        <div className="notice">
          <p>
            O feed, o limite de dois contatos e a primeira abordagem pelo
            advogado dependem de revisão jurídica em conjunto antes de qualquer
            piloto. Controles técnicos não substituem parecer da assessoria
            jurídica, consulta ao TED, encarregado e responsável técnico por
            dados.
          </p>
        </div>
      </main>
    </Site>
  );
}
