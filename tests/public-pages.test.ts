import { describe, expect, test } from "bun:test";
import { readFile } from "node:fs/promises";
import { registrationSchema } from "../src/app/api/early-access/route";

const source = (path: string) =>
  readFile(new URL(`../${path}`, import.meta.url), "utf8");

describe("cadastro de interesse", () => {
  test("envia exatamente os campos que a API valida", async () => {
    const page = await source("src/app/cadastro/page.tsx");
    const formFields = [...page.matchAll(/ name="(\w+)"/g)].map((m) => m[1]);

    expect([...new Set(formFields)].sort()).toEqual(
      Object.keys(registrationSchema.shape).sort(),
    );
  });
});

describe("páginas públicas", () => {
  test("a landing demonstra só estados abstratos, sem caso inventado", async () => {
    const page = await source("src/app/page.tsx");

    expect(page).toContain("Limite de contatos atingido");
    expect(page).not.toMatch(/fict[ií]ci|exemplo/i);
  });

  test("o mural em limite atingido não oferece ação", async () => {
    const page = await source("src/app/mural/page.tsx");
    const limited = page.slice(page.indexOf('title: "Dois contatos"'), page.indexOf("export default"));

    expect(limited).toContain("Limite de contatos atingido");
    expect(limited).not.toContain("open: true");
    expect(page).not.toMatch(/fict[ií]ci|exemplo/i);
  });
});
