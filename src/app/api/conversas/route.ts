import { forbidden, requireRole } from "@/modules/access/session";
import {
  messageViolations,
  startConversation,
  startSchema,
} from "@/modules/conversations";

export async function POST(request: Request) {
  const session = await requireRole("lawyer");
  if (!session) return forbidden();

  const parsed = startSchema.safeParse(await request.json().catch(() => null));
  const violations = parsed.success ? messageViolations(parsed.data.message) : [];
  if (!parsed.success || violations.length) {
    return Response.json(
      { message: [...(parsed.error?.issues.map((i) => i.message) ?? []), ...violations][0] },
      { status: 422 },
    );
  }

  const id = await startConversation(session.user.id, parsed.data);
  if (id === "forbidden") return forbidden();
  if (id === "full") {
    return Response.json(
      { message: "Limite de contatos atingido." },
      { status: 409 },
    );
  }
  return Response.json({ id }, { status: 201 });
}
