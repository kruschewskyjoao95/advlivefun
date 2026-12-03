"use client";

import { Suspense, FormEvent, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { PublicLayout } from "../../_components/public-layout";

function Start() {
  const router = useRouter();
  const publication = useSearchParams().get("publicacao") ?? "";
  const [status, setStatus] = useState("");
  const [sending, setSending] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSending(true);
    setStatus("");

    const message = String(
      new FormData(event.currentTarget).get("message") ?? "",
    );
    try {
      const response = await fetch("/api/conversas", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ publicationId: publication, message }),
      });
      const payload = (await response.json()) as { id?: string; message: string };
      if (!response.ok) throw new Error(payload.message);
      router.replace(`/conversas/${payload.id}`);
    } catch (error) {
      setStatus(
        error instanceof Error ? error.message : "Não foi possível enviar.",
      );
      setSending(false);
    }
  }

  return (
    <main className="content-page" id="conteudo">
      <p className="eyebrow">Advogado</p>
      <h1>Primeira mensagem.</h1>
      <p>Apresente-se sem prometer resultado e sem linguagem promocional.</p>

      <form className="form-shell" method="post" onSubmit={handleSubmit}>
        <div className="field">
          <label htmlFor="message">Mensagem *</label>
          <textarea
            id="message"
            name="message"
            rows={6}
            minLength={2}
            maxLength={2000}
            required
          />
        </div>
        <button
          className="button button-primary"
          type="submit"
          disabled={sending}
        >
          {sending ? "Enviando…" : "Iniciar conversa"}
        </button>
        <p
          className="form-status"
          data-error={!!status}
          role="status"
          aria-live="polite"
        >
          {status}
        </p>
      </form>
    </main>
  );
}

export default function StartPage() {
  return (
    <PublicLayout>
      <Suspense fallback={null}>
        <Start />
      </Suspense>
    </PublicLayout>
  );
}
