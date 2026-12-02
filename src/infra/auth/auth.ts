import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { magicLink } from "better-auth/plugins/magic-link";
import { betterAuth } from "better-auth";
import { db } from "@/server/db";
import * as schema from "@/server/db/schema";

export const auth = betterAuth({
  database: drizzleAdapter(db, { provider: "pg", schema }),
  emailAndPassword: { enabled: false },
  user: {
    additionalFields: {
      // null até a pessoa escolher na primeira entrada.
      role: { type: "string", required: false, input: false },
    },
  },
  plugins: [
    magicLink({
      // shortcut: sem envio de e-mail, o link sai no terminal do `bun dev`.
      // Trocar por um provedor de e-mail antes de qualquer acesso real.
      sendMagicLink: async ({ email, url }) => {
        console.info(`[dev] link mágico para ${email}: ${url}`);
      },
    }),
  ],
});
