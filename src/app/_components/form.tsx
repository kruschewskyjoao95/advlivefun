"use client";

import { useActionState, type ReactNode } from "react";
import type { ActionState } from "../actions";

type Props = {
  action: (state: ActionState, formData: FormData) => Promise<ActionState>;
  children: ReactNode;
  submit: string;
  className?: string;
};

/** Formulário com Server Action: mostra o retorno e desabilita o botão. */
export function ActionForm({ action, children, submit, className }: Props) {
  const [state, formAction, pending] = useActionState(action, { message: "" });

  return (
    <form className={className ?? "form"} action={formAction}>
      {children}
      <button className="button button-primary" type="submit" disabled={pending}>
        {pending ? "Aguarde…" : submit}
      </button>
      <p className="form-status" role="status" aria-live="polite">
        {state.message}
      </p>
    </form>
  );
}

/** Botão de ação simples (sair, remover publicação). */
export function ActionButton({
  action,
  children,
  className,
}: {
  action: (formData: FormData) => Promise<void>;
  children: ReactNode;
  className?: string;
}) {
  return (
    <form action={action} className="inline-form">
      <button className={className ?? "button"} type="submit">
        {children}
      </button>
    </form>
  );
}
