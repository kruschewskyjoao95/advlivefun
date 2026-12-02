"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { PublicLayout } from "../_components/public-layout";
import { AREAS, CITIES } from "@/lib/signup-options";

type Status = { kind: "idle" | "success" | "error"; message: string };

export default function SignupPage() {
  const [status, setStatus] = useState<Status>({
    kind: "idle",
    message: "",
  });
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

      if (!response.ok) {
        throw new Error(payload.message);
      }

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
    <PublicLayout>
      <main className="content-page" id="conteudo">
        <p className="eyebrow">Acesso antecipado</p>
        <h1>Entre na construção.</h1>
        <p>
          Cadastre seu interesse no piloto. Não pedimos CPF, inscrição OAB,
          documentos ou qualquer descrição de caso nesta etapa. Cidade e área
          servem só para escolher onde começa a primeira turma.
        </p>

        <form className="form-shell" method="post" onSubmit={handleSubmit}>
          <div
            aria-hidden="true"
            style={{ position: "absolute", clipPath: "inset(50%)" }}
          >
            <label htmlFor="website">Não preencha este campo</label>
            <input
              id="website"
              name="website"
              tabIndex={-1}
              autoComplete="off"
            />
          </div>

          <div className="field">
            <label htmlFor="name">Nome completo *</label>
            <input
              id="name"
              name="name"
              type="text"
              autoComplete="name"
              maxLength={120}
              required
              enterKeyHint="next"
            />
          </div>

          <div className="field">
            <label htmlFor="email">E-mail *</label>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              spellCheck={false}
              autoCapitalize="none"
              maxLength={254}
              required
              enterKeyHint="next"
            />
          </div>

          <fieldset className="field">
            <legend>Qual é o seu perfil? *</legend>
            <div className="choice-list">
              <label className="choice">
                <input
                  name="profileType"
                  type="radio"
                  value="client"
                  required
                />
                Quero publicar uma dúvida
              </label>
              <label className="choice">
                <input name="profileType" type="radio" value="lawyer" />
                Quero atuar como advogado(a)
              </label>
            </div>
          </fieldset>

          <div className="field">
            <label htmlFor="city">Cidade *</label>
            <select id="city" name="city" required>
              <option value="">Selecione</option>
              {CITIES.map((city) => (
                <option key={city} value={city}>
                  {city}
                </option>
              ))}
            </select>
          </div>

          <div className="field">
            <label htmlFor="area">Área de interesse *</label>
            <select id="area" name="area" required>
              <option value="">Selecione</option>
              {AREAS.map((area) => (
                <option key={area} value={area}>
                  {area}
                </option>
              ))}
            </select>
          </div>

          <div className="checkbox-field">
            <input id="privacy-consent" name="privacyConsent" type="checkbox" />
            <label htmlFor="privacy-consent">
              Concordo em receber informações sobre o acesso antecipado e li a{" "}
              <Link href="/privacidade">política de privacidade</Link>. *
            </label>
          </div>

          <button
            className="button button-primary"
            type="submit"
            disabled={submitting}
          >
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
      </main>
    </PublicLayout>
  );
}
