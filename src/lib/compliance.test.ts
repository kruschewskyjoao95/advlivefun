import { describe, expect, test } from "bun:test";
import {
  assertPlatformCharge,
  findIdentifiers,
  identifierViolation,
  validateInformativeProfile,
  validateLawyerReply,
} from "./compliance";

describe("compliance de publicidade", () => {
  test("aceita informação profissional sóbria e frases legítimas de atendimento", () => {
    expect(
      validateInformativeProfile(
        "Advogada inscrita na OAB, com atuação em direito contratual.",
      ),
    ).toEqual({ approved: true, violations: [] });
    expect(
      validateInformativeProfile("Você pode pedir justiça gratuita no seu caso.").approved,
    ).toBe(true);
    expect(
      validateInformativeProfile("A indenização pode chegar a R$ 5000 pelo que descreveu.").approved,
    ).toBe(true);
    expect(
      validateInformativeProfile("Dá para pedir o parcelamento do débito.").approved,
    ).toBe(true);
  });

  test("rejeita promessa, consulta gratuita e apelo mercadológico na primeira abordagem", () => {
    expect(
      validateInformativeProfile(
        "Garantimos resultado com desconto. Contrate agora.",
      ),
    ).toEqual({
      approved: false,
      violations: ["O texto contém linguagem promocional ou promessa vedada."],
    });
    expect(
      validateInformativeProfile("Ofereço consulta gratuita para avaliar seu caso.").approved,
    ).toBe(false);
    expect(
      validateInformativeProfile("Causa ganha, só paga se ganhar e parcelamos em 10x.").approved,
    ).toBe(false);
    expect(
      validateInformativeProfile("Podemos conversar sobre honorários ad exitum.").approved,
    ).toBe(false);
  });

  test("nas respostas privadas permite discutir honorários e bloqueia promessa, desconto e urgência", () => {
    expect(
      validateLawyerReply("Podemos conversar sobre honorários ad exitum.").approved,
    ).toBe(true);
    expect(
      validateLawyerReply("Você pode pedir justiça gratuita no seu caso.").approved,
    ).toBe(true);
    expect(
      validateLawyerReply("A indenização pode chegar a R$ 5000 pelo que descreveu.").approved,
    ).toBe(true);
    expect(
      validateLawyerReply("Dá para pedir o parcelamento do débito.").approved,
    ).toBe(true);
    expect(validateLawyerReply("É causa ganha, garantimos 100% de sucesso.").approved).toBe(
      false,
    );
    expect(validateLawyerReply("Fecho com desconto se você contratar agora.").approved).toBe(
      false,
    );
  });
});

describe("separação financeira", () => {
  test("aceita assinatura da plataforma", () => {
    expect(() => assertPlatformCharge("platform_subscription")).not.toThrow();
  });

  test("bloqueia cobrança de honorários", () => {
    expect(() => assertPlatformCharge("legal_fees")).toThrow(
      "não pode cobrar, reter ou repassar honorários",
    );
  });
});

describe("bloqueio de identificadores", () => {
  const find = (text: string) => findIdentifiers(text);

  test("aceita resumo sem identificador", () => {
    expect(find("Dúvida sobre rescisão de contrato de trabalho em 2024.")).toEqual([]);
  });

  test("detecta CPF formatado e sem pontuação", () => {
    expect(find("meu CPF é 123.456.789-09")).toEqual(["CPF"]);
    expect(find("cpf 52998224725")).toEqual(["CPF"]);
  });

  test("detecta telefone, e-mail e CNPJ", () => {
    expect(find("liga (11) 98888-7777")).toEqual(["Telefone"]);
    expect(find("+55 11 3456-7890")).toEqual(["Telefone"]);
    expect(find("manda para joao@exemplo.com.br")).toEqual(["E-mail"]);
    expect(find("empresa 12.345.678/0001-95")).toEqual(["Documento"]);
  });

  test("número de processo não vira telefone nem CPF", () => {
    expect(find("processo 0001234-56.2024.8.26.0100")).toEqual([
      "Número de processo",
    ]);
    expect(find("protocolo nº 2024/45678")).toEqual(["Número de processo"]);
  });

  test("devolve categorias únicas e nunca o valor", () => {
    expect(find("123.456.789-09 e 987.654.321-00")).toEqual(["CPF"]);
    expect(find("cláusula 12, artigo 927")).toEqual([]);
    expect(find("ano 2024, valor 1500")).toEqual([]);
  });

  test("mensagem por categoria, sem o valor", () => {
    expect(identifierViolation("CPF")).toBe(
      "CPF não é permitido no resumo público.",
    );
    expect(identifierViolation("Número de processo")).not.toContain("0100");
  });
});
