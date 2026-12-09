import type { Metadata } from "next";
import Link from "next/link";
import { Site } from "../_components/site";

export const metadata: Metadata = { title: "Como funciona" };
export const instant = false;

export default function HowItWorksPage() {
  return (
    <Site>
      <main className="page page-narrow" id="conteudo">
        <p className="eyebrow">Como funciona</p>
        <h1>Um resumo. Duas conversas no máximo.</h1>
        <p className="lead">
          A pessoa publica uma dúvida sem dados identificáveis. Advogados
          aprovados veem o resumo no feed e até dois podem iniciar conversa.
          Conversar não é contratar.
        </p>

        <h2>1. Publicar só o necessário</h2>
        <p>
          Área, cidade/UF e um resumo de até 300 caracteres. Nomes, CPF,
          telefone, e-mail, número de processo e link são bloqueados no resumo
          público. A prévia mostra exatamente o cartão que o advogado verá.
          Limites: até duas publicações ativas, nunca duas da mesma área, e no
          máximo duas a cada 30 dias.
        </p>

        <h2>2. O advogado inicia o contato</h2>
        <p>
          Iniciar conversa ocupa uma das duas vagas e consome um crédito de
          teste em definitivo (não há devolução automática por falta de
          resposta; estorno é apenas manual em caso de spam, fraude ou
          identidade falsa). Nome completo e número/UF da OAB do profissional
          aparecem para a pessoa na conversa.
        </p>

        <h2>3. Contato direto, sem intermediação da escolha</h2>
        <p>
          A plataforma não intermedia quem a pessoa escolhe nem pune a troca de
          canais de contato na conversa. O chat serve para o contato inicial:
          as partes podem seguir diretamente fora da plataforma (WhatsApp,
          telefone, e-mail ou atendimento próprio) para preservar o sigilo
          profissional e negociar eventual contratação sem participação da
          JurisAdv.
        </p>

        <h2>4. Retenção curta e sigilo</h2>
        <p>
          Conversas inativas por 30 dias arquivam como somente leitura, e o
          histórico fica guardado por até 90 dias contados da última mensagem
          (com aviso 15 dias antes da exclusão). A moderação nunca lê o
          histórico completo de uma conversa.
        </p>

        <div className="notice">
          <p>
            Esta é a mecânica em teste local. Nenhum caso real é recebido e
            nada aqui substitui parecer jurídico. A JurisAdv não presta
            orientação, não indica o “advogado certo”, não garante resultado e
            não participa do contrato nem dos honorários.
          </p>
        </div>

        <p className="actions">
          <Link className="button button-primary" href="/entrar">
            Entrar
          </Link>
          <Link className="button" href="/privacidade">
            Privacidade
          </Link>
        </p>
      </main>
    </Site>
  );
}
