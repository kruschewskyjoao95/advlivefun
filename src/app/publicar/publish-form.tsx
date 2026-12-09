"use client";

import { useActionState, useState } from "react";
import { POST_CITIES } from "@/lib/city";
import { MAX_CONTACTS, MAX_SUMMARY } from "@/lib/rules";
import { AREAS } from "@/lib/signup-options";
import type { ActionState } from "../actions";
import { editarPublicacao, publicar } from "../actions";

type Editing = {
  id: string;
  area: string;
  city: string;
  summary: string;
} | null;

export function PublishForm({ editing }: { editing: Editing }) {
  const [state, formAction, pending] = useActionState<ActionState, FormData>(
    editing ? editarPublicacao : publicar,
    { message: "" },
  );
  const [area, setArea] = useState(editing?.area ?? "");
  const [city, setCity] = useState(editing?.city ?? "");
  const [summary, setSummary] = useState(editing?.summary ?? "");

  return (
    <form className="form" action={formAction}>
      {editing && <input type="hidden" name="id" value={editing.id} />}
      <label className="field">
        Área *
        <select
          name="area"
          value={area}
          onChange={(event) => setArea(event.target.value)}
          required
        >
          <option value="">Selecione</option>
          {AREAS.filter((item) => item !== "Outra").map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
      </label>
      <label className="field">
        Cidade *
        <select
          name="city"
          value={city}
          onChange={(event) => setCity(event.target.value)}
          required
        >
          <option value="">Selecione</option>
          {POST_CITIES.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
      </label>
      <label className="field">
        Resumo da dúvida * ({summary.length}/{MAX_SUMMARY})
        <textarea
          name="summary"
          rows={5}
          minLength={20}
          maxLength={MAX_SUMMARY}
          value={summary}
          onChange={(event) => setSummary(event.target.value)}
          required
        />
      </label>

      <section className="preview" aria-label="Prévia do que o advogado vê">
        <p className="eyebrow">Prévia: é isto que o advogado vê</p>
        <p className="post-meta">
          {area || "Área"} · {city || "Cidade"}
        </p>
        <p className="post-summary">{summary || "Seu resumo aparece aqui."}</p>
        <p className="slots">{MAX_CONTACTS} de {MAX_CONTACTS} contatos disponíveis</p>
      </section>

      <label className="checkbox">
        <input name="consent" type="checkbox" required />
        Autorizo que este resumo seja mostrado a advogados aprovados, e estou
        ciente de que até dois podem iniciar conversa comigo. *
      </label>
      <button className="button button-primary" type="submit" disabled={pending}>
        {pending ? "Aguarde…" : editing ? "Salvar" : "Publicar"}
      </button>
      <p className="form-status" role="status" aria-live="polite">
        {state.message}
      </p>
    </form>
  );
}
