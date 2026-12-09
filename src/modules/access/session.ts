import { eq } from "drizzle-orm";
import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { auth } from "@/infra/auth/auth";
import { db } from "@/server/db";
import { user } from "@/server/db/schema";

export type Role = "client" | "lawyer" | "admin";
export type Actor = typeof user.$inferSelect;

export async function currentActor(): Promise<Actor | null> {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return null;
  const [row] = await db.select().from(user).where(eq(user.id, session.user.id));
  return row ?? null;
}

export function isSuspended(actor: Actor, now = new Date()) {
  return (
    !!actor.removedAt || (!!actor.suspendedUntil && actor.suspendedUntil > now)
  );
}

/** Só devolve quem pode usar a plataforma; o resto é redirecionado. */
export async function activeActor(): Promise<Actor> {
  const actor = await currentActor();
  if (!actor) redirect("/entrar");
  if (isSuspended(actor)) redirect("/suspenso");
  if (actor.role !== "admin" && actor.validationStatus !== "approved") {
    redirect("/conta");
  }
  return actor;
}

export async function adminActor(): Promise<Actor> {
  const actor = await currentActor();
  if (!actor || actor.role !== "admin") notFound();
  return actor;
}
