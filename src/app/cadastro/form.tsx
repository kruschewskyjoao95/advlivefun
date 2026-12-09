"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { AREAS, CITIES } from "@/lib/signup-options";

type Status = { kind: "idle" | "success" | "error"; message: string };

/** Lista de interesse da Etapa 1: não cria conta nem recebe caso. */
export function InterestForm() {
  const [status, setStatus] = useState<Status>({ kind: "idle", message: "" });
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setStatus({ kind: "idle", message: "" });

    const form = event.currentTarget;
    const body = Object.fromEntries(new FormData(form));

    try {
      const response = await fetch("/api/early-access", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const payload = (await response.json()) as { message: string };

      if (!response.ok) throw new Error(payload.message);

      form.reset();
      setStatus({ kind: "success", message: payload.message });
    } catch (error) {
      setStatus({
        kind: "error",
        message:
          error instanceof Error
            ? error.message
            : "Não foi possível registrar seu interesse.",
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className="form" method="post" onSubmit={handleSubmit}>
      <div aria-hidden="true" style={{ position: "absolute", clipPath: "inset(50%)" }}>
        <label htmlFor="website">Não preencha este campo</label>
        <input id="website" name="website" tabIndex={-1} autoComplete="off" />
      </div>

      <label className="field">
        Nome completo *
        <input name="name" type="text" autoComplete="name" maxLength={120} required />
      </label>
      <label className="field">
        E-mail *
        <input name="email" type="email" autoComplete="email" maxLength={254} required />
      </label>

      <fieldset className="field">
        <legend>Qual é o seu perfil? *</legend>
        <label className="choice">
          <input name="profileType" type="radio" value="client" required />
          Quero publicar uma dúvida
        </label>
        <label className="choice">
          <input name="profileType" type="radio" value="lawyer" />
          Quero atuar como advogado(a)
        </label>
      </fieldset>

      <label className="field">
        Cidade *
        <select name="city" required defaultValue="">
          <option value="">Selecione</option>
          {CITIES.map((city) => (
            <option key={city} value={city}>
              {city}
            </option>
          ))}
        </select>
      </label>
      <label className="field">
        Área de interesse *
        <select name="area" required defaultValue="">
          <option value="">Selecione</option>
          {AREAS.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
      </label>

      <label className="checkbox">
        <input name="privacyConsent" type="checkbox" required />
        Concordo em receber informações sobre o acesso antecipado e li a
        <Link href="/privacidade">política de privacidade</Link>. *
      </label>

      <button className="button button-primary" type="submit" disabled={submitting}>
        {submitting ? "Registrando interesse…" : "Participar do piloto"}
      </button>
      <p
        className="form-status"
        data-error={status.kind === "error"}
        role="status"
        aria-live="polite"
      >
        {status.message}
      </p>
    </form>
  );
}
