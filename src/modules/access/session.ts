import { headers } from "next/headers";
import { z } from "zod";
import { db } from "@/server/db";
import { user } from "@/server/db/schema";
import { auth } from "@/infra/auth/auth";
import { eq } from "drizzle-orm";

export const ROLES = ["client", "lawyer"] as const;
export type Role = (typeof ROLES)[number];

export const roleSchema = z.object({ role: z.enum(ROLES) });

export async function requireSession() {
  return auth.api.getSession({ headers: await headers() });
}

/** Deriva o ator da sessão; o papel vem do corpo, já validado na rota. */
export async function setOwnRole(role: Role) {
  const session = await requireSession();
  if (!session) return false;

  await db.update(user).set({ role }).where(eq(user.id, session.user.id));
  return true;
}

/** Sessão exigindo um papel; devolve null se não houver sessão ou o papel divergir. */
export async function requireRole(role: Role) {
  const session = await requireSession();
  return session?.user.role === role ? session : null;
}

export function forbidden() {
  return Response.json({ message: "Acesso negado." }, { status: 403 });
}
