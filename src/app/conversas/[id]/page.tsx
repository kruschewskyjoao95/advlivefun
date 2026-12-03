import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { PublicLayout } from "../../_components/public-layout";
import { Composer } from "./composer";
import { requireSession } from "@/modules/access/session";
import { getConversation } from "@/modules/conversations";

export const metadata: Metadata = {
  title: "Conversa",
  robots: { index: false },
};
// Depende da sessão da requisição; não pode ser pré-renderizada.
export const instant = false;

export default async function ConversationPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await requireSession();
  if (!session) redirect("/entrar");

  const conversation = await getConversation(session.user.id, (await params).id);
  if (!conversation) notFound();

  const me = session.user.id;

  return (
    <PublicLayout>
      <main className="content-page wide" id="conteudo">
        <p className="eyebrow">Conversa com {conversation.withName}</p>
        <h1>
          {conversation.area} · {conversation.city}
        </h1>
        <p className="disclosure">{conversation.summary}</p>

        <ol className="chat" aria-label="Mensagens">
          {conversation.thread.map((message) => (
            <li key={message.id} data-mine={message.senderId === me}>
              <strong>
                {message.senderId === me ? "Você" : conversation.withName}
              </strong>
              <p>{message.body}</p>
            </li>
          ))}
        </ol>

        <Composer conversationId={conversation.id} />
        <p>
          <Link href="/conversas">Voltar para conversas</Link>
        </p>
      </main>
    </PublicLayout>
  );
}
