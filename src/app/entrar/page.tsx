import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { UFS } from "@/lib/rules";
import { currentActor, isSuspended } from "@/modules/access/session";
import { ActionForm } from "../_components/form";
import { Site } from "../_components/site";
import { criarConta, entrar } from "../actions";

export const metadata: Metadata = { title: "Entrar" };
export const instant = false;

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ modo?: string }>;
}) {
  const actor = await currentActor();
  if (actor) redirect(isSuspended(actor) ? "/suspenso" : "/");
  const signup = (await searchParams).modo === "cadastro";

  return (
    <Site>
      <main className="page page-narrow" id="conteudo">
        {signup ? (
          <>
            <p className="eyebrow">Convite</p>
            <h1>Criar conta</h1>
            <p className="lead">
              O acesso é restrito a convidados. CPF e telefone são usados só
              para validação e segurança (não aparecem no feed); nome completo e
              número/UF da OAB do advogado são exibidos ao destinatário na
              conversa (CED, art. 44).
            </p>
            <ActionForm action={criarConta} submit="Criar conta e entrar">
              <label className="field">
                Código de convite *
                <input name="invite" type="text" required autoComplete="off" />
              </label>
              <fieldset className="field">
                <legend>Como você vai usar o JurisAdv? *</legend>
                <label className="choice">
                  <input name="role" type="radio" value="client" required />
                  Quero publicar uma dúvida
                </label>
                <label className="choice">
                  <input name="role" type="radio" value="lawyer" />
                  Sou advogado(a)
                </label>
              </fieldset>
              <label className="field">
                Nome completo *
                <input name="name" type="text" autoComplete="name" maxLength={120} required />
              </label>
              <label className="field">
                E-mail *
                <input name="email" type="email" autoComplete="email" required />
              </label>
              <label className="field">
                Senha (mínimo 8 caracteres) *
                <input name="password" type="password" autoComplete="new-password" minLength={8} required />
              </label>
              <label className="field">
                CPF *
                <input name="cpf" type="text" inputMode="numeric" required />
              </label>
              <label className="field">
                Telefone com DDD *
                <input name="phone" type="tel" autoComplete="tel" required />
              </label>
              <label className="field">
                Número da OAB (só advogados)
                <input name="oabNumber" type="text" inputMode="numeric" />
              </label>
              <label className="field">
                UF da OAB (só advogados)
                <select name="oabUf" defaultValue="">
                  <option value="">Selecione</option>
                  {UFS.map((uf) => (
                    <option key={uf} value={uf}>
                      {uf}
                    </option>
                  ))}
                </select>
              </label>
              <p className="hint">
                No teste, a validação é manual: um administrador confere os
                dados e aprova a conta. Nada é verificado em base externa.
              </p>
            </ActionForm>
            <p>
              Já tem conta? <Link href="/entrar">Entrar</Link>
            </p>
          </>
        ) : (
          <>
            <p className="eyebrow">Acesso</p>
            <h1>Entrar</h1>
            <ActionForm action={entrar} submit="Entrar">
              <label className="field">
                E-mail *
                <input name="email" type="email" autoComplete="email" required />
              </label>
              <label className="field">
                Senha *
                <input name="password" type="password" autoComplete="current-password" required />
              </label>
            </ActionForm>
            <p>
              Tem convite? <Link href="/entrar?modo=cadastro">Criar conta</Link>
            </p>
          </>
        )}
      </main>
    </Site>
  );
}
