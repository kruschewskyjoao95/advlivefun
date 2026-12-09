import Link from "next/link";
import type { ReactNode } from "react";
import { currentActor, isSuspended } from "@/modules/access/session";

/** Cabeçalho e rodapé públicos. Nunca há link para o painel. */
export async function Site({ children }: { children: ReactNode }) {
  const actor = await currentActor();
  const usable = actor && !isSuspended(actor) ? actor : null;

  return (
    <>
      <a className="skip-link" href="#conteudo">
        Pular para o conteúdo
      </a>
      <header className="site-header">
        <Link className="brand" href="/">
          Juris<span>Adv</span>
        </Link>
        <nav aria-label="Navegação principal">
          <Link href="/como-funciona">Como funciona</Link>
          {usable?.role === "lawyer" && <Link href="/">Feed</Link>}
          {usable?.role === "client" && <Link href="/publicar">Publicar dúvida</Link>}
          {usable && <Link href="/conversas">Conversas</Link>}
          {usable ? (
            <Link href="/conta">Minha conta</Link>
          ) : (
            <Link href="/entrar">Entrar</Link>
          )}
        </nav>
      </header>
      {children}
      <footer className="site-footer">
        <p>
          JurisAdv · feed de dúvidas jurídicas em teste local. Nenhum caso real é
          recebido nesta fase.
        </p>
        <nav aria-label="Institucional">
          <Link href="/privacidade">Privacidade</Link>
          <Link href="/compliance">Compliance</Link>
          <Link href="/cadastro">Lista de interesse</Link>
        </nav>
      </footer>
    </>
  );
}
