import Link from "next/link";
import type { ReactNode } from "react";
import { adminActor } from "@/modules/access/session";
import { sair } from "../../actions";

/** Painel sem navegação pública: só quem é admin chega aqui. */
export async function AdminShell({ children }: { children: ReactNode }) {
  const actor = await adminActor();
  return (
    <>
      <header className="site-header">
        <span className="brand">
          Juris<span>Adv</span> · painel
        </span>
        <nav aria-label="Painel">
          <Link href="/admin">Fila</Link>
          <Link href="/admin/suspensoes">Suspensões</Link>
          <Link href="/admin/usuarios">Usuários</Link>
          <Link href="/admin/auditoria">Auditoria</Link>
        </nav>
        <span className="hint">{actor.email}</span>
        <form action={sair} className="inline-form">
          <button className="button button-ghost" type="submit">
            Sair
          </button>
        </form>
      </header>
      <main className="page" id="conteudo">
        {children}
      </main>
    </>
  );
}
