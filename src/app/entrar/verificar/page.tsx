"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { PublicLayout } from "../../_components/public-layout";
import { authClient } from "@/lib/auth-client";

// shortcut: o GET da API do Better Auth também consome o token; o ADR 0001
// pede confirmação por POST antes de valer em produção.
function Verify() {
  const router = useRouter();
  const params = useSearchParams();
  const token = params.get("token") ?? "";
  const role = params.get("papel") ?? "";
  const started = useRef(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (started.current) return;
    started.current = true;

    (async () => {
      // O link autentica; o papel escolhido no formulário é gravado pelo servidor.
      const result = await authClient.magicLink.verify({
        query: { token, callbackURL: "/conta" },
      });
      if (result.error) {
        setError("O link é inválido ou já foi usado. Peça um novo.");
        return;
      }

      if (role === "client" || role === "lawyer") {
        await fetch("/api/acesso/papel", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ role }),
        });
      }
      router.replace("/conta");
      router.refresh();
    })();
  }, [token, role, router]);

  return (
    <main className="content-page" id="conteudo">
      <p className="eyebrow">Acesso</p>
      <h1>{error ? "Não foi possível entrar." : "Confirmando seu acesso…"}</h1>
      {error && <p>{error}</p>}
    </main>
  );
}

export default function VerifyPage() {
  return (
    <PublicLayout>
      <Suspense fallback={null}>
        <Verify />
      </Suspense>
    </PublicLayout>
  );
}
