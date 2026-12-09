import type { Metadata } from "next";
import Link from "next/link";
import { Site } from "../_components/site";

export const metadata: Metadata = { title: "Privacidade" };
export const instant = false;

export default function PrivacyPage() {
  return (
    <Site>
      <main className="page page-narrow" id="conteudo">
        <p className="eyebrow">Privacidade por desenho</p>
        <h1>Coletar menos. Mostrar só o necessário.</h1>

        <h2>Cadastro e validação</h2>
        <p>
          Para entrar, a pessoa informa nome, e-mail, CPF e telefone; o
          advogado informa também número e UF da OAB. CPF e telefone servem
          apenas para validação e segurança e não aparecem no feed nem na
          conversa. Nome completo e número/UF da OAB do advogado são exibidos
          ao destinatário nas conversas, em cumprimento ao art. 44 do Código de
          Ética e Disciplina. Nesta fase de teste a validação é manual e nada é
          consultado em base externa. Ao encerrar a conta, os dados de cadastro
          são apagados.
        </p>

        <h2>Publicação</h2>
        <p>
          O resumo público tem área, cidade/UF e até 300 caracteres, com
          identificadores bloqueados. Ele é visível apenas para advogados
          aprovados. Denunciada, a publicação sai do feed até a revisão, e o
          autor recebe um aviso genérico, sem saber quem denunciou.
        </p>

        <h2>Conversas</h2>
        <p>
          Cada conversa é lida somente pela pessoa e por aquele advogado, e
          serve apenas para o contato inicial (detalhes sensíveis e contratação
          devem seguir fora da plataforma). A outra conversa da mesma publicação
          é invisível. Para preservar o sigilo profissional, a moderação nunca
          lê o histórico completo: em denúncia da pessoa autora, acessa apenas
          a primeira abordagem do advogado; em denúncia do advogado, apenas
          metadados — todo acesso fica registrado na auditoria.
        </p>

        <h2>Avisos</h2>
        <p>
          Os avisos não trazem conteúdo do caso, nome ou trecho de mensagem:
          apenas que há uma atualização e o caminho para entrar.
        </p>

        <h2>Retenção</h2>
        <p>
          Conversas ficam por até 90 dias a partir da última mensagem (com
          aviso 15 dias antes da exclusão), salvo denúncia pendente ou ordem
          judicial (legal hold). Publicações removidas saem do feed na hora. Ao
          encerrar a conta, os dados de exibição e validação são apagados e as
          publicações saem do feed.
        </p>

        <div className="notice">
          <p>
            Esta é uma política de engenharia para a fase de teste. A versão de
            produção precisa informar controlador, encarregado, bases legais,
            prazo e canal para direitos dos titulares, e depende de revisão
            jurídica.
          </p>
        </div>

        <p>
          <Link href="/compliance">Política de compliance</Link>
        </p>
      </main>
    </Site>
  );
}
