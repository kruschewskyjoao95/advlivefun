import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { betterAuth } from "better-auth";
import { nextCookies } from "better-auth/next-js";
import { db } from "@/server/db";
import * as schema from "@/server/db/schema";

export const auth = betterAuth({
  database: drizzleAdapter(db, { provider: "pg", schema }),
  emailAndPassword: { enabled: true, minPasswordLength: 8 },
  user: {
    additionalFields: {
      // client | lawyer | admin — definido no cadastro, nunca pelo cliente.
      role: { type: "string", required: false, input: false },
    },
  },
  // Necessário para gravar a sessão quando o login roda em Server Action.
  plugins: [nextCookies()],
});
