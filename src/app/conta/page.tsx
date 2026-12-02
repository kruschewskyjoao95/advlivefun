import type { Metadata } from "next";
import { PublicLayout } from "../_components/public-layout";
import { SignOut } from "./sign-out";
import { requireSession } from "@/modules/access/session";
import { redirect } from "next/navigation";

export const metadata: Metadata = { title: "Minha conta" };

// A página depende da sessão da requisição, então não pode ser pré-renderizada.
export const instant = false;

export default async function AccountPage() {
  const session = await requireSession();
  if (!session) redirect("/entrar");

  const { user } = session;

  return (
    <PublicLayout>
      <main className="content-page" id="conteudo">
        <p className="eyebrow">Minha conta</p>
        <h1>Olá, {user.name || user.email}.</h1>
        <dl>
          <dt>E-mail</dt>
          <dd>{user.email}</dd>
          <dt>Papel</dt>
          <dd>
            {user.role === "lawyer"
              ? "Advogado(a)"
              : user.role === "client"
                ? "Cliente"
                : "Ainda não escolhido"}
          </dd>
        </dl>
        <SignOut />
      </main>
    </PublicLayout>
  );
}
