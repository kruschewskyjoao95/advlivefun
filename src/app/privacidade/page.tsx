import type { Metadata } from "next";
import { PublicLayout } from "../_components/public-layout";

export const metadata: Metadata = {
  title: "Privacidade",
};

export default function PrivacyPage() {
  return (
    <PublicLayout>
      <main className="content-page" id="conteudo">
        <p className="eyebrow">Privacidade por desenho</p>
        <h1>Coletar menos. Compartilhar somente com finalidade.</h1>
        <p>
          Nesta fase inicial, a JurisAdv coleta apenas os dados fornecidos no
          cadastro de acesso antecipado: nome, e-mail, tipo de perfil, estado
          (UF), área de interesse e consentimento. A finalidade é informar
          sobre a evolução do acesso à plataforma, escolher a UF e a área da
          primeira turma e convidar para entrevistas de validação. Estado e
          área não descrevem nenhum caso e não são tornados públicos.
        </p>

        <h2>Dados de casos jurídicos</h2>
        <p>
          A publicação proposta armazenará, de forma separada, um resumo
          autorizado para o mural e o eventual contexto privado de uma
          conversa. O resumo não deve incluir nomes de pessoas, CPF, números de
          processo, documentos ou outros identificadores. Conversas precisam
          de autenticação, autorização por participante, retenção definida e
          registro mínimo de acessos excepcionais.
        </p>

        <h2>Pagamentos</h2>
        <p>
          A Stripe processará a mensalidade proposta para habilitar o início
          de contato. Dados de cartão são enviados diretamente à Stripe e não
          devem ser recebidos pela aplicação. Texto de casos e conversas não
          deve entrar em metadados de cobrança; honorários não transitam pela
          plataforma.
        </p>

        <h2>Direitos e retenção</h2>
        <p>
          A lista de acesso antecipado deve manter os dados apenas enquanto
          necessária para este contato e ser expurgada ou anonimizada ao fim
          da finalidade. A versão de produção precisa informar prazo,
          controlador, canal para direitos e bases legais aplicáveis.
        </p>

        <div className="notice">
          <p>
            Esta é uma política inicial de engenharia. O mural e as conversas
            não entrarão em produção sem revisão jurídica, definição de
            retenção, canal para titulares e ensaio de exclusão e incidente.
          </p>
        </div>
      </main>
    </PublicLayout>
  );
}
