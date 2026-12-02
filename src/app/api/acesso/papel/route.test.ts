import { describe, expect, test } from "bun:test";
import { handleRoleRequest } from "./route";
import { requireSession } from "@/modules/access/session";

type Session = Awaited<ReturnType<typeof requireSession>>;

// Sem cookie de sessão, o módulo de acesso não devolve ator.
const noSession: typeof requireSession = async () => null as Session;
const withSession: typeof requireSession = async () => ({}) as Session;
const post = (body: string, getSession = noSession) =>
  handleRoleRequest(
    new Request("http://localhost/api/acesso/papel", { method: "POST", body }),
    getSession,
  );
const json = (value: unknown) => JSON.stringify(value);

describe("POST /api/acesso/papel", () => {
  test("responde 422 para papel fora da lista", async () => {
    expect((await post(json({ role: "admin" }), withSession)).status).toBe(422);
  });

  test("responde 422 para corpo que não é JSON", async () => {
    expect((await post("{", withSession)).status).toBe(422);
  });

  test("sem sessão, responde 401 e não define papel", async () => {
    const response = await post(json({ role: "lawyer" }), async () => null);
    expect(response.status).toBe(401);
    expect(await response.json()).toEqual({ message: "Faça login primeiro." });
  });
});
