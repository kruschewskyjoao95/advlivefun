"use client";

import Link from "next/link";
import { useSession } from "@/lib/auth-client";

export function AuthNav() {
  const { data: session, isPending } = useSession();
  if (isPending) return null;

  const role = (session?.user as { role?: string | null } | undefined)?.role;

  return (
    <>
      {role === "lawyer" && <Link href="/mural">Mural</Link>}
      {role === "client" && <Link href="/publicar">Publicar dúvida</Link>}
      {session && <Link href="/conversas">Conversas</Link>}
      {session ? (
        <Link href="/conta">Minha conta</Link>
      ) : (
        <Link href="/entrar">Entrar</Link>
      )}
    </>
  );
}
