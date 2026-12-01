import type { Metadata } from "next";
import Link from "next/link";
import { PublicLayout } from "../_components/public-layout";

export const metadata: Metadata = {
  title: "Como funciona",
};

export default function HowItWorksPage() {
  return (
    <PublicLayout>
      <main className="content-page" id="conteudo">
        <p className="eyebrow">Como funciona</p>
        <h1>Um resumo. Duas conversas no máximo.</h1>
        <p>
          A proposta da JurisAdv começa com uma pessoa cadastrada que publica
          uma dúvida sem dados identificáveis. Advogados verificados podem
          consultar o mural, mas somente dois conseguem iniciar conversas.
          Abrir uma conversa é diferente de contratar um serviço.
        </p>

        <h2>1. Publique somente o necessário</h2>
        <p>
          A pessoa informa área, UF e um resumo curto. A prévia mostra
          exatamente o cartão que entrará no mural. Não devem constar nomes,
          CPF, telefone, número de processo, documentos ou identificação de
          terceiros.
        </p>

        <h2>2. Dois advogados podem começar a conversar</h2>
        <p>
          Um profissional verificado com assinatura ativa pode iniciar a
          primeira mensagem. O sistema reserva uma das duas vagas no mesmo
          momento em que cria a conversa. A compra não reserva publicações nem
          garante acesso ao caso que motivou a assinatura.
        </p>

        <h2>3. O limite continua visível</h2>
        <p>
          Depois da segunda conversa, o cartão continua no mural com a
          indicação “Limite de contatos atingido”, sem link ou botão. As duas
          conversas seguem independentes: nenhum profissional acessa a outra
          conversa e a pessoa decide se responde, encerra ou contrata.
        </p>

        <h2>4. Retirada e encerramento são diferentes</h2>
        <p>
          Retirar a publicação impede novas abordagens. Encerrar uma conversa
          impede novos envios nela e não libera a vaga no caso. Conversas
          existentes seguem sua própria política de retenção e acesso.
        </p>

        <div className="notice">
          <p>
            Este é o fluxo proposto para o piloto, ainda sujeito a revisão
            jurídica. A JurisAdv não presta orientação, não assina mandato,
            não garante resultado e não participa do contrato ou pagamento de
            honorários.
          </p>
        </div>

        <Link className="button button-primary" href="/cadastro">
          Participar da lista do piloto
        </Link>
        <p>
          <Link href="/mural">Ver os estados do mural em demonstração abstrata</Link>
        </p>
      </main>
    </PublicLayout>
  );
}
