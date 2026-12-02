import Link from "next/link";
import type { ReactNode } from "react";
import { AuthNav } from "./auth-nav";

export function PublicLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <a className="skip-link" href="#conteudo">
        Pular para o conteúdo
      </a>
      <header className="site-header">
        <Link className="brand" href="/" aria-label="JurisAdv, página inicial">
          <span className="brand-mark" aria-hidden="true">
            J
          </span>
          Juris<span>Adv</span>
        </Link>
        <nav aria-label="Navegação principal">
          <Link href="/como-funciona">Como funciona</Link>
          <Link href="/compliance">Compliance</Link>
          <AuthNav />
          <Link className="nav-cta" href="/cadastro">
            Solicitar acesso
          </Link>
        </nav>
      </header>
      {children}
      <footer>
        <p>JurisAdv · Proposta de mural jurídico em validação.</p>
        <div>
          <Link href="/privacidade">Privacidade</Link>
          <Link href="/compliance">Política de compliance</Link>
        </div>
      </footer>
    </>
  );
}
