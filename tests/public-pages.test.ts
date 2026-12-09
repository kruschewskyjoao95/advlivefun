import { describe, expect, test } from "bun:test";
import { readFile } from "node:fs/promises";
import { registrationSchema } from "../src/app/api/early-access/route";

const source = (path: string) =>
  readFile(new URL(`../${path}`, import.meta.url), "utf8");

describe("cadastro de interesse", () => {
  test("envia exatamente os campos que a API valida", async () => {
    const page = await source("src/app/cadastro/form.tsx");
    const formFields = [...page.matchAll(/ name="(\w+)"/g)].map((m) => m[1]);

    expect([...new Set(formFields)].sort()).toEqual(
      Object.keys(registrationSchema.shape).sort(),
    );
  });
});

describe("páginas públicas", () => {
  test("a landing e o feed só mostram estados abstratos, sem caso inventado", async () => {
    const [landing, feed] = await Promise.all([
      source("src/app/page.tsx"),
      source("src/app/_components/feed.tsx"),
    ]);

    expect(feed).toContain("Limite de contatos atingido");
    expect(landing).not.toMatch(/fict[ií]ci|exemplo/i);
    expect(feed).not.toMatch(/fict[ií]ci|exemplo/i);
  });

  test("a navegação pública não revela o painel", async () => {
    const site = await source("src/app/_components/site.tsx");

    expect(site).not.toContain("/admin");
  });

  test("o feed é só do advogado: sem comentários e sem votos", async () => {
    const feed = await source("src/app/_components/feed.tsx");

    expect(feed).not.toMatch(/coment[áa]rio|voto|curtir/i);
  });
});
