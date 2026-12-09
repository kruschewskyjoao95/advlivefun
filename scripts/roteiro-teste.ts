/**
 * Roteiro ponta a ponta do teste local, contra o banco de desenvolvimento.
 * Cria contas de teste, roda o fluxo e apaga tudo no fim.
 * Uso: bun --env-file=.env.local scripts/roteiro-teste.ts
 */
import { eq, inArray, or } from "drizzle-orm";
import { auth } from "../src/infra/auth/auth";
import { decideValidation } from "../src/modules/admin";
import type { Actor } from "../src/modules/access/session";
import {
  endConversation,
  getConversation,
  reply,
  startConversation,
} from "../src/modules/conversations";
import { sweep } from "../src/modules/lifecycle";
import { listFeed, publish } from "../src/modules/publications";
import { db } from "../src/server/db";
import {
  auditEvents,
  casePublications,
  conversations,
  user,
} from "../src/server/db/schema";

const SUFIXO = Date.now();
const criados: string[] = [];
let passos = 0;

function ok(condicao: unknown, descricao: string) {
  passos++;
  if (!condicao) throw new Error(`FALHOU: ${descricao}`);
  console.log(`ok  ${descricao}`);
}

async function conta(nome: string, papel: "client" | "lawyer" | "admin"): Promise<Actor> {
  const email = `${nome}-${SUFIXO}@example.com`;
  const created = await auth.api.signUpEmail({
    body: { name: nome, email, password: "teste-local-123" },
  });
  await db
    .update(user)
    .set({
      role: papel,
      cpf: "52998224725",
      phone: "71988887777",
      oabNumber: papel === "lawyer" ? "12345" : null,
      oabUf: papel === "lawyer" ? "BA" : null,
      validationStatus: "approved",
      credits: papel === "lawyer" ? 5 : 0,
    })
    .where(eq(user.id, created.user.id));
  criados.push(created.user.id);
  const [ator] = await db.select().from(user).where(eq(user.id, created.user.id));
  return ator;
}

const idDe = (result: { id: string; resumed?: boolean } | { error: string }) => {
  if (!("id" in result)) throw new Error("esperava uma conversa criada");
  return result.id;
};

const creditos = async (id: string) =>
  Number((await db.select({ credits: user.credits }).from(user).where(eq(user.id, id)))[0].credits);

const publicacao = {
  area: "Trabalhista",
  city: "Salvador (BA)",
  summary: "Fui desligado sem justa causa e não recebi as verbas rescisórias no prazo.",
  consent: "on",
} as const;

try {
  const admin = await conta("admin", "admin");
  const cliente = await conta("cliente", "client");
  const advogado1 = await conta("advogado1", "lawyer");
  const advogado2 = await conta("advogado2", "lawyer");
  const advogado3 = await conta("advogado3", "lawyer");

  // Validação manual pelo painel.
  const pendente = await conta("pendente", "lawyer");
  await db.update(user).set({ validationStatus: "pending", credits: 0 }).where(eq(user.id, pendente.id));
  ok((await decideValidation(admin, pendente.id, true, "dados conferidos no teste")) === null, "admin aprova validação");
  ok((await creditos(pendente.id)) === 5, "advogado aprovado recebe 5 créditos de teste");
  ok((await decideValidation(admin, pendente.id, true, "x")) !== null, "decisão sem motivo não salva");

  // Publicação e feed.
  ok((await publish(cliente.id, publicacao)) === null, "cliente publica");
  ok((await publish(cliente.id, publicacao)) !== null, "segunda publicação da mesma área é bloqueada");
  const [post] = await listFeed(advogado1.id, { uf: "BA" });
  ok(post.area === "Trabalhista" && post.city === "Salvador", "feed mostra área, cidade e filtra por UF");

  // Dois contatos; o terceiro bate no limite. Crédito é gasto na abertura.
  const c1 = await startConversation(advogado1, post.id, "Sou advogado(a) e entendi o resumo. Qual foi a data do desligamento?");
  ok("id" in c1, "advogado 1 inicia conversa");
  const c2 = await startConversation(advogado2, post.id, "Posso conversar sobre a rescisão. Você já recebeu o TRCT?");
  ok("id" in c2 && "id" in c1, "advogado 2 inicia conversa");
  const c3 = await startConversation(advogado3, post.id, "Olá, posso conversar sobre o prazo.");
  ok("error" in c3 && c3.error === "Limite de contatos atingido.", "terceiro advogado é bloqueado");
  ok((await creditos(advogado1.id)) === 4, "crédito é consumido ao iniciar conversa");
  ok(Number((await listFeed(advogado3.id, {}))[0].contacts) === 2, "feed mostra 2 contatos usados");

  // Cliente vê OAB do advogado; troca de contato no chat é livre (sem suspensão).
  const visaoCliente = await getConversation(cliente.id, idDe(c1));
  ok(visaoCliente?.other.oab === "12345/BA", "cliente vê OAB/UF do advogado na conversa");
  ok("sent" in (await reply(cliente, idDe(c1), "Pode me chamar no (71) 98888-7777.")), "troca de contato no chat é permitida sem punição");

  // Trava do Provimento 205 vale também nas respostas do advogado.
  const promocional = await reply(advogado1, idDe(c1), "Consulta gratuita e causa ganha com desconto.");
  ok("error" in promocional, "linguagem promocional do advogado é bloqueada na resposta");

  // Encerrar conversa vira somente leitura sem devolver crédito nem reabrir vaga.
  const encerrada = await endConversation(cliente, idDe(c2), "Obrigado pelo contato. Decidi encerrar esta conversa por aqui.");
  ok("ended" in encerrada, "cliente encerra conversa");
  ok((await creditos(advogado2.id)) === 4, "encerrar conversa não devolve crédito");
  const c2Apos = await getConversation(advogado2.id, idDe(c2));
  ok(c2Apos?.status === "ended", "conversa encerrada vira somente leitura");

  // Silêncio total de 30 dias arquiva sem devolver crédito nem reabrir vaga.
  await db
    .update(conversations)
    .set({ lastMessageAt: new Date(Date.now() - 31 * 86_400_000) })
    .where(eq(conversations.id, idDe(c1)));
  await sweep();
  const arquivada = await getConversation(advogado1.id, idDe(c1));
  ok(arquivada?.status === "ended" && arquivada.endedReason === "silence_30d", "30 dias de silêncio arquiva conversa");
  ok((await creditos(advogado1.id)) === 4, "arquivamento por silêncio não devolve crédito");
  ok(Number((await listFeed(advogado3.id, {}))[0].contacts) === 2, "vagas permanecem ocupadas");

  console.log(`\n${passos} verificações passaram`);
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
} finally {
  // Limpa tudo o que o roteiro criou.
  const publicacoes = await db
    .select({ id: casePublications.id })
    .from(casePublications)
    .where(inArray(casePublications.authorId, criados));
  await db
    .delete(conversations)
    .where(
      or(
        inArray(conversations.lawyerId, criados),
        inArray(
          conversations.publicationId,
          publicacoes.map((item) => item.id),
        ),
      ),
    );
  await db.delete(casePublications).where(inArray(casePublications.authorId, criados));
  await db.delete(auditEvents).where(inArray(auditEvents.actorId, criados));
  await db.delete(user).where(inArray(user.id, criados));
}
process.exit(process.exitCode ?? 0);
