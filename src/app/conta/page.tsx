import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { UFS } from "@/lib/rules";
import { currentActor, isSuspended } from "@/modules/access/session";
import { ActionButton, ActionForm } from "../_components/form";
import { Site } from "../_components/site";
import { encerrarConta, reenviarValidacao, sair } from "../actions";

export const metadata: Metadata = { title: "Minha conta" };
export const instant = false;

export default async function AccountPage() {
  const actor = await currentActor();
  if (!actor) redirect("/entrar");
  if (isSuspended(actor)) redirect("/suspenso");
  if (actor.role === "admin") redirect("/admin");

  const approved = actor.validationStatus === "approved";
  const lawyer = actor.role === "lawyer";

  return (
    <Site>
      <main className="page page-narrow" id="conteudo">
        <p className="eyebrow">Minha conta</p>
        <h1>{actor.name}</h1>
        <dl className="facts">
          <dt>E-mail</dt>
          <dd>{actor.email}</dd>
          <dt>Perfil</dt>
          <dd>{lawyer ? "Advogado(a)" : "Pessoa que publica dúvidas"}</dd>
          <dt>Validação</dt>
          <dd>
            {approved
              ? "Aprovada manualmente (teste)"
              : actor.validationStatus === "rejected"
                ? "Não foi possível validar"
                : "Em análise"}
          </dd>
          {lawyer && approved && (
            <>
              <dt>Créditos de teste</dt>
              <dd>{actor.credits}</dd>
            </>
          )}
        </dl>

        {!approved && (
          <section className="notice">
            {actor.validationStatus === "rejected" ? (
              <p>
                Não foi possível validar sua conta. Confira os dados e tente de
                novo.
              </p>
            ) : (
              <p>
                Sua conta está em análise. Você não publica, não vê o feed e
                não conversa até a aprovação.
              </p>
            )}
            <ActionForm action={reenviarValidacao} submit="Enviar para análise">
              <label className="field">
                CPF *
                <input name="cpf" type="text" inputMode="numeric" required />
              </label>
              <label className="field">
                Telefone com DDD *
                <input name="phone" type="tel" required />
              </label>
              {lawyer && (
                <>
                  <label className="field">
                    Número da OAB *
                    <input name="oabNumber" type="text" inputMode="numeric" required />
                  </label>
                  <label className="field">
                    UF da OAB *
                    <select name="oabUf" defaultValue="" required>
                      <option value="">Selecione</option>
                      {UFS.map((uf) => (
                        <option key={uf} value={uf}>
                          {uf}
                        </option>
                      ))}
                    </select>
                  </label>
                </>
              )}
            </ActionForm>
          </section>
        )}

        <div className="actions">
          {approved &&
            (lawyer ? (
              <Link className="button button-primary" href="/">
                Ver o feed
              </Link>
            ) : (
              <Link className="button button-primary" href="/publicar">
                Publicar uma dúvida
              </Link>
            ))}
          {approved && (
            <Link className="button" href="/conversas">
              Conversas
            </Link>
          )}
          <ActionButton action={sair}>Sair</ActionButton>
        </div>

        {approved && (
          <details className="disclosure">
            <summary>Encerrar minha conta</summary>
            <p>
              Os dados de validação e de exibição são apagados, suas
              publicações saem do feed e as conversas existentes seguem o prazo
              máximo de retenção de 90 dias, sem seus dados de cadastro.
            </p>
            <form action={encerrarConta} className="form">
              <label className="field">
                Digite ENCERRAR para confirmar
                <input name="confirm" type="text" required />
              </label>
              <button className="button button-danger" type="submit">
                Encerrar conta
              </button>
            </form>
          </details>
        )}
      </main>
    </Site>
  );
}
