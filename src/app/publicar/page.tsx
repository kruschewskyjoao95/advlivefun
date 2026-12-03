"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { PublicLayout } from "../_components/public-layout";
import { AREAS } from "@/lib/signup-options";
import { POST_CITIES } from "@/lib/city";

export default function PublishPage() {
  const router = useRouter();
  const [status, setStatus] = useState("");
  const [sending, setSending] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSending(true);
    setStatus("");

    const form = event.currentTarget;
    try {
      const response = await fetch("/api/publicacoes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(Object.fromEntries(new FormData(form))),
      });
      const payload = (await response.json()) as { message: string };
      if (!response.ok) throw new Error(payload.message);
      router.push("/conversas");
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Não foi possível publicar.");
      setSending(false);
    }
  }

  return (
    <PublicLayout>
      <main className="content-page" id="conteudo">
        <p className="eyebrow">Cliente</p>
        <h1>Publique sua dúvida.</h1>
        <p>
          Escreva um resumo curto, sem nomes, CPF, telefone, e-mail ou número de
          processo. Ele fica visível só para advogados cadastrados, e até dois
          podem iniciar conversa com você.
        </p>

        <form className="form-shell" method="post" onSubmit={handleSubmit}>
          <div className="field">
            <label htmlFor="area">Área *</label>
            <select id="area" name="area" required>
              <option value="">Selecione</option>
              {AREAS.filter((area) => area !== "Outra").map((area) => (
                <option key={area} value={area}>
                  {area}
                </option>
              ))}
            </select>
          </div>

          <div className="field">
            <label htmlFor="city">Cidade *</label>
            <select id="city" name="city" required>
              <option value="">Selecione</option>
              {POST_CITIES.map((city) => (
                <option key={city} value={city}>
                  {city}
                </option>
              ))}
            </select>
          </div>

          <div className="field">
            <label htmlFor="summary">Resumo da dúvida *</label>
            <textarea
              id="summary"
              name="summary"
              rows={6}
              minLength={20}
              maxLength={600}
              required
            />
          </div>

          <div className="checkbox-field">
            <input id="consent" name="consent" type="checkbox" required />
            <label htmlFor="consent">
              Autorizo que este resumo seja mostrado a advogados cadastrados na
              minha cidade e área. *
            </label>
          </div>

          <button className="button button-primary" type="submit" disabled={sending}>
            {sending ? "Publicando…" : "Publicar no mural"}
          </button>
          <p className="form-status" data-error={!!status} role="status" aria-live="polite">
            {status}
          </p>
        </form>
      </main>
    </PublicLayout>
  );
}
