import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { currentActor, isSuspended } from "@/modules/access/session";
import { ActionButton } from "../_components/form";
import { Site } from "../_components/site";
import { sair } from "../actions";

export const metadata: Metadata = { title: "Acesso restrito", robots: { index: false } };
export const instant = false;

export default async function SuspendedPage() {
  const actor = await currentActor();
  if (!actor) redirect("/entrar");
  if (!isSuspended(actor)) redirect("/");

  return (
    <Site>
      <main className="page page-narrow" id="conteudo">
        <p className="eyebrow">Acesso restrito</p>
        <h1>Sua conta está com acesso restrito</h1>

        <p className="notice">
          {actor.removedAt
            ? "Esta conta foi encerrada ou removida."
            : `O acesso está suspenso até ${actor.suspendedUntil?.toLocaleString("pt-BR")}.`}
        </p>

        <div className="actions">
          <ActionButton action={sair}>Sair</ActionButton>
          <Link className="button button-ghost" href="/privacidade">
            Privacidade
          </Link>
        </div>
      </main>
    </Site>
  );
}
