/**
 * Cria os dois acessos de administração (Q44): admin e admincliente.
 * As senhas são geradas aqui e mostradas uma única vez; troque-as depois.
 * Uso: bun --env-file=.env.local scripts/seed-admin.ts
 */
import { randomBytes } from "node:crypto";
import { eq } from "drizzle-orm";
import { auth } from "../src/infra/auth/auth";
import { db } from "../src/server/db";
import { user } from "../src/server/db/schema";

const ADMINS = ["admin@jurisadv.test", "admincliente@jurisadv.test"];

for (const email of ADMINS) {
  const [existing] = await db.select({ id: user.id }).from(user).where(eq(user.email, email));
  if (existing) {
    console.log(`${email}: já existe`);
    continue;
  }
  const password = randomBytes(12).toString("base64url");
  const created = await auth.api.signUpEmail({ body: { name: email.split("@")[0], email, password } });
  await db
    .update(user)
    .set({ role: "admin", validationStatus: "approved" })
    .where(eq(user.id, created.user.id));
  console.log(`${email}  senha: ${password}`);
}
process.exit(0);
