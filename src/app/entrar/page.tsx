"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { PublicLayout } from "../_components/public-layout";
import { authClient } from "@/lib/auth-client";

type Mode = "signin" | "signup";
type Status = { kind: "idle" | "success" | "error"; message: string };

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>("signin");
  const [status, setStatus] = useState<Status>({ kind: "idle", message: "" });
  const [sending, setSending] = useState(false);
  const signingUp = mode === "signup";

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSending(true);
    setStatus({ kind: "idle", message: "" });

    const form = event.currentTarget;
    const data = Object.fromEntries(new FormData(form));
    const email = String(data.email ?? "");
    const password = String(data.password ?? "");

    try {
      const result = signingUp
        ? await authClient.signUp.email({
            name: String(data.name ?? ""),
            email,
            password,
          })
        : await authClient.signIn.email({ email, password });

      if (result.error) {
        throw new Error(
          result.error.message ?? "Não foi possível entrar. Tente de novo.",
        );
      }

      // O papel vem do formulário, mas só é gravado pelo servidor, com sessão.
      if (signingUp) {
        const role = await fetch("/api/acesso/papel", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ role: data.role }),
        });
        if (!role.ok) throw new Error("Não foi possível salvar seu perfil.");
      }

      router.replace("/conta");
      router.refresh();
    } catch (error) {
      setStatus({
        kind: "error",
        message:
          error instanceof Error
            ? error.message
            : "Não foi possível concluir. Tente de novo.",
      });
    } finally {
      setSending(false);
    }
  }

  return (
    <PublicLayout>
      <main className="content-page" id="conteudo">
        <p className="eyebrow">Acesso</p>
        <h1>{signingUp ? "Crie sua conta." : "Entre com seu e-mail e senha."}</h1>
        <p>
          {signingUp ? "Já tem conta? " : "Ainda não tem conta? "}
          <button
            type="button"
            className="button button-light"
            onClick={() => {
              setMode(signingUp ? "signin" : "signup");
              setStatus({ kind: "idle", message: "" });
            }}
          >
            {signingUp ? "Entrar" : "Criar conta"}
          </button>
        </p>

        <form className="form-shell" method="post" onSubmit={handleSubmit}>
          {signingUp && (
            <div className="field">
              <label htmlFor="name">Nome completo *</label>
              <input
                id="name"
                name="name"
                type="text"
                autoComplete="name"
                maxLength={120}
                required
              />
            </div>
          )}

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
            />
          </div>

          <div className="field">
            <label htmlFor="password">Senha *</label>
            <input
              id="password"
              name="password"
              type="password"
              autoComplete={signingUp ? "new-password" : "current-password"}
              minLength={8}
              required
            />
          </div>

          {signingUp && (
            <fieldset className="field">
              <legend>Como você vai usar o JurisAdv? *</legend>
              <div className="choice-list">
                <label className="choice">
                  <input name="role" type="radio" value="client" required />
                  Quero publicar uma dúvida (cliente)
                </label>
                <label className="choice">
                  <input name="role" type="radio" value="lawyer" />
                  Quero atuar como advogado(a)
                </label>
              </div>
            </fieldset>
          )}

          <button
            className="button button-primary"
            type="submit"
            disabled={sending}
          >
            {sending
              ? "Aguarde…"
              : signingUp
                ? "Criar conta e entrar"
                : "Entrar"}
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
