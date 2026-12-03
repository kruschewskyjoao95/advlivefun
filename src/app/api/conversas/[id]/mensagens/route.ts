import { forbidden, requireSession } from "@/modules/access/session";
import {
  messageViolations,
  replySchema,
  sendMessage,
} from "@/modules/conversations";

type Context = { params: Promise<{ id: string }> };

export async function POST(request: Request, { params }: Context) {
  const session = await requireSession();
  if (!session) return forbidden();

  const { id } = await params;
  const parsed = replySchema.safeParse(await request.json().catch(() => null));
  const violations = parsed.success ? messageViolations(parsed.data.message) : [];
  if (!parsed.success || violations.length) {
    return Response.json(
      { message: [...(parsed.error?.issues.map((i) => i.message) ?? []), ...violations][0] },
      { status: 422 },
    );
  }

  if (!(await sendMessage(session.user.id, id, parsed.data.message))) {
    return forbidden();
  }
  return Response.json({ message: "Mensagem enviada." }, { status: 201 });
}
