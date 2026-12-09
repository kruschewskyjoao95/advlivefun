import { describe, expect, test } from "bun:test";
import {
  FAREWELL_DEFAULT,
  MAX_SUMMARY,
  isValidCpf,
  isValidOab,
  isValidPhone,
  publicationLimit,
  retentionCutoffs,
  summaryViolations,
} from "./rules";

describe("despedida padrão", () => {
  test("não promete nem insinua orientação jurídica gratuita", () => {
    expect(FAREWELL_DEFAULT).not.toMatch(/orienta[cç]/i);
    expect(summaryViolations(FAREWELL_DEFAULT)).toEqual([]);
  });
});

describe("resumo público", () => {
  test("aceita resumo sem identificador e com até 300 caracteres", () => {
    expect(summaryViolations("Fui desligado sem receber as verbas rescisórias.")).toEqual([]);
    expect(MAX_SUMMARY).toBe(300);
  });

  test("bloqueia identificadores e link", () => {
    expect(summaryViolations("meu CPF é 123.456.789-09")).toContain("CPF");
    expect(summaryViolations("processo 0001234-56.2024.8.26.0100")).toContain(
      "Número de processo",
    );
    expect(summaryViolations("detalhes em exemplo.com")).toContain("Link");
  });
});

describe("limite de publicações", () => {
  const base = { activeCount: 0, sameAreaActive: 0, last30Days: 0 };

  test("permite publicar dentro do limite", () => {
    expect(publicationLimit(base)).toBeNull();
    expect(publicationLimit({ ...base, activeCount: 1, last30Days: 1 })).toBeNull();
  });

  test("bloqueia duas da mesma área, duas ativas além do limite e mais de duas em 30 dias", () => {
    expect(publicationLimit({ ...base, sameAreaActive: 1 })).toContain("nesta área");
    expect(publicationLimit({ ...base, activeCount: 2 })).toContain("2 publicações ativas");
    expect(publicationLimit({ ...base, last30Days: 2 })).toContain("30 dias");
  });
});

describe("retenção curta de 90 dias", () => {
  test("avisa 15 dias antes de apagar e só apaga depois de 90 dias", () => {
    const { purge, warn } = retentionCutoffs(new Date("2026-12-09T12:00:00Z"));

    expect(purge.toISOString()).toBe("2026-09-10T12:00:00.000Z");
    expect(warn.toISOString()).toBe("2026-09-25T12:00:00.000Z");
    // Uma conversa de ontem não entra em nenhuma das duas janelas.
    expect(new Date("2026-12-08T12:00:00Z") < warn).toBe(false);
  });
});

describe("validação de cadastro", () => {
  test("CPF com dígitos verificadores", () => {
    expect(isValidCpf("529.982.247-25")).toBe(true);
    expect(isValidCpf("52998224725")).toBe(true);
    expect(isValidCpf("111.111.111-11")).toBe(false);
    expect(isValidCpf("529.982.247-26")).toBe(false);
    expect(isValidCpf("123")).toBe(false);
  });

  test("telefone com DDD", () => {
    expect(isValidPhone("(71) 98888-7777")).toBe(true);
    expect(isValidPhone("+55 11 3456-7890")).toBe(true);
    expect(isValidPhone("98888-7777")).toBe(false);
  });

  test("OAB com número e UF", () => {
    expect(isValidOab("12345", "BA")).toBe(true);
    expect(isValidOab("12345", "XX")).toBe(false);
    expect(isValidOab("", "BA")).toBe(false);
  });
});
