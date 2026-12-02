"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { PublicLayout } from "../_components/public-layout";
import { authClient } from "@/lib/auth-client";
import type { Role } from "@/modules/access/session";

type Status = { kind: "idle" | "success" | "error"; message: string };

export default function LoginPage() {
  const router = useRouter();
  const [status, setStatus] = useState<Status>({ kind: "idle", message: "" });
  const [sending, setSending] = useState(false);
  const [devLink, setDevLink] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSending(true);
    setStatus({ kind: "idle", message: "" });

    const form = event.currentTarget;
    const email = String(new FormData(form).get("email") ?? "");
    const role = String(new FormData(form).get("role") ?? "") as Role;

    try {
      const callbackURL = `/entrar/verificar?papel=${role}`;
      await authClient.signIn.magicLink({ email, callbackURL });

      // Em desenvolvimento o link também aparece aqui, já que não há e-mail.
      const dev = await fetch(
        `/api/acesso/link-dev?email=${encodeURIComponent(email)}&callbackURL=${encodeURIComponent(callbackURL)}`,
      ).then((r) => (r.ok ? r.json() : null));

      setStatus({
        kind: "success",
        message: dev?.link
          ? "Link de acesso (somente em desenvolvimento):"
          : "Se o e-mail estiver liberado, enviamos um link de acesso.",
      });
      if (dev?.link) setDevLink(dev.link);
    } catch {
      setStatus({
        kind: "error",
        message: "Não foi possível enviar o link. Tente de novo.",
      });
    } finally {
      setSending(false);
      router.refresh();
    }
  }

  return (
    <PublicLayout>
      <main className="content-page" id="conteudo">
        <p className="eyebrow">Acesso</p>
        <h1>Entre com seu e-mail.</h1>
        <p>
          Sem senha: enviaremos um link único para o seu e-mail. Ele vale uma
          única vez e expira logo.
        </p>

        <form className="form-shell" method="post" onSubmit={handleSubmit}>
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

          <button
            className="button button-primary"
            type="submit"
            disabled={sending}
          >
            {sending ? "Enviando…" : "Enviar link de acesso"}
          </button>
          <p
            className="form-status"
            data-error={status.kind === "error"}
            role="status"
            aria-live="polite"
          >
            {status.message}
          </p>
          {devLink && (
            <p>
              <a href={devLink}>{devLink}</a>
            </p>
          )}
        </form>
      </main>
    </PublicLayout>
  );
}
