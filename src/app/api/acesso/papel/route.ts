import { roleSchema, requireSession, setOwnRole } from "@/modules/access/session";

type GetSession = typeof requireSession;

export async function handleRoleRequest(
  request: Request,
  getSession: GetSession = requireSession,
) {
  if (!(await getSession())) {
    return Response.json({ message: "Faça login primeiro." }, { status: 401 });
  }

  const parsed = roleSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return Response.json({ message: "Papel inválido." }, { status: 422 });
  }

  await setOwnRole(parsed.data.role);
  return Response.json({ role: parsed.data.role });
}

export function POST(request: Request) {
  return handleRoleRequest(request);
}
