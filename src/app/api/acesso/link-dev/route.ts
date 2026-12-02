import { auth } from "@/infra/auth/auth";

// shortcut: dev only — devolve o link mágico na tela, sem e-mail. Em produção
// responde 404. Remover quando houver provedor de e-mail.
export async function GET(request: Request) {
  if (process.env.NODE_ENV === "production") {
    return new Response(null, { status: 404 });
  }

  const params = new URL(request.url).searchParams;
  const email = params.get("email") ?? "";
  const callbackURL = params.get("callbackURL") ?? "";
  let link = "";
  const originalInfo = console.info;
  console.info = (...args: unknown[]) => {
    const match = String(args[0]).match(/https?:\/\/\S+/);
    if (match) link = match[0];
  };

  try {
    await auth.api.signInMagicLink({
      body: { email, callbackURL },
      headers: request.headers,
    });
  } finally {
    console.info = originalInfo;
  }

  return Response.json({ link });
}
