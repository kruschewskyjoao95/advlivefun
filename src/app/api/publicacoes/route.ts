import { forbidden, requireRole } from "@/modules/access/session";
import {
  publicationSchema,
  publicationViolations,
  publish,
} from "@/modules/case-board";

export async function POST(request: Request) {
  const session = await requireRole("client");
  if (!session) return forbidden();

  const parsed = publicationSchema.safeParse(
    await request.json().catch(() => null),
  );
  const violations = parsed.success ? publicationViolations(parsed.data) : [];
  if (!parsed.success || violations.length) {
    return Response.json(
      { message: [...parsed.error?.issues.map((i) => i.message) ?? [], ...violations][0] },
      { status: 422 },
    );
  }

  await publish(session.user.id, parsed.data);
  return Response.json({ message: "Publicação no mural." }, { status: 201 });
}
