"use client";

import Link from "next/link";
import { useSession } from "@/lib/auth-client";

export function AuthNav() {
  const { data: session, isPending } = useSession();

  if (isPending) return null;

  return session ? (
    <Link href="/conta">Minha conta</Link>
  ) : (
    <Link href="/entrar">Entrar</Link>
  );
}
