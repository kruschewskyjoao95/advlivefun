"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";

export function Composer({ conversationId }: { conversationId: string }) {
  const router = useRouter();
  const [status, setStatus] = useState("");
  const [sending, setSending] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSending(true);
    setStatus("");
    const form = event.currentTarget;

    try {
      const response = await fetch(`/api/conversas/${conversationId}/mensagens`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: new FormData(form).get("message") }),
      });
      if (!response.ok) throw new Error((await response.json()).message);
      form.reset();
      router.refresh();
    } catch (error) {
      setStatus(
        error instanceof Error ? error.message : "Não foi possível enviar.",
      );
    } finally {
      setSending(false);
    }
  }

  return (
    <form className="form-shell" method="post" onSubmit={handleSubmit}>
      <div className="field">
        <label htmlFor="message">Resposta</label>
        <textarea
          id="message"
          name="message"
          rows={3}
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
        {sending ? "Enviando…" : "Enviar"}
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
  );
}
