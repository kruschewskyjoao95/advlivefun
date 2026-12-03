import { describe, expect, test } from "bun:test";
import {
  publicationSchema,
  publicationViolations,
} from "./case-board";
import { canViewConversation, messageViolations } from "./conversations";
import { splitCity } from "@/lib/city";

const valid = {
  area: "Trabalhista",
  city: "Salvador (BA)",
  summary: "Preciso de orientação sobre horas extras não pagas pela empresa.",
  consent: "on",
} as const;

describe("publicação", () => {
  test("aceita um resumo mínimo sem identificadores", () => {
    const parsed = publicationSchema.safeParse(valid);
    expect(parsed.success).toBe(true);
    expect(publicationViolations(valid)).toEqual([]);
  });

  test("bloqueia CPF e telefone no resumo sem devolver o valor", () => {
    const input = { ...valid, summary: `${valid.summary} CPF 123.456.789-00, ligue 71 98888-7777.` };
    const violations = publicationViolations(input);

    expect(violations).toContain("CPF não é permitido no resumo público.");
    expect(violations).toContain("Telefone não é permitido no resumo público.");
    expect(violations.join()).not.toContain("123.456");
  });

  test("rejeita resumo curto, área 'Outra' e consentimento ausente", () => {
    expect(publicationSchema.safeParse({ ...valid, summary: "curto" }).success).toBe(false);
    expect(publicationSchema.safeParse({ ...valid, area: "Outra" }).success).toBe(false);
    expect(publicationSchema.safeParse({ ...valid, consent: undefined }).success).toBe(false);
  });

  test("bloqueia identificador em mensagem de conversa", () => {
    expect(messageViolations("Me chame no e-mail teste@example.com")).toHaveLength(1);
    expect(messageViolations("Posso te ajudar com isso.")).toEqual([]);
    expect(messageViolations("a@b.com")[0]).toBe("E-mail não é permitido nas mensagens.");
  });

  test("só a autora e o advogado da conversa podem vê-la", () => {
    const conversation = { lawyerId: "l", authorId: "a" };
    expect(canViewConversation("a", conversation)).toBe(true);
    expect(canViewConversation("l", conversation)).toBe(true);
    expect(canViewConversation("outro", conversation)).toBe(false);
  });

  test("separa cidade e UF", () => {
    expect(splitCity("Salvador (BA)")).toEqual({ city: "Salvador", uf: "BA" });
  });
});
