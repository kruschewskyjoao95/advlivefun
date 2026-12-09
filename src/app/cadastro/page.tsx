import type { Metadata } from "next";
import { Site } from "../_components/site";
import { InterestForm } from "./form";

export const metadata: Metadata = { title: "Lista de interesse" };
export const instant = false;

export default function InterestPage() {
  return (
    <Site>
      <main className="page page-narrow" id="conteudo">
        <p className="eyebrow">Lista de interesse</p>
        <h1>Entre na construção.</h1>
        <p className="lead">
          Cadastre seu interesse no piloto. Não pedimos CPF, inscrição OAB,
          documentos ou qualquer descrição de caso nesta etapa. Cidade e área
          servem só para escolher onde começa a primeira turma.
        </p>
        <InterestForm />
        <p className="hint">
          O acesso à plataforma é por convite. Esta lista não cria conta.
        </p>
      </main>
    </Site>
  );
}
