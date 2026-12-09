/**
 * Massa de teste do feed: 10 casos fictícios com autor marcado (Q3).
 * Uso: bun --env-file=.env.local scripts/seed-casos-ficticios.ts
 * Limpar: bun --env-file=.env.local scripts/seed-casos-ficticios.ts --limpar
 */
import { eq } from "drizzle-orm";
import { CONSENT_VERSION } from "../src/modules/publications";
import { db } from "../src/server/db";
import { casePublications, user } from "../src/server/db/schema";

const AUTHOR = "casos-ficticios-demo";
const limpar = process.argv.includes("--limpar");

if (limpar) {
  await db.delete(casePublications).where(eq(casePublications.authorId, AUTHOR));
  await db.delete(user).where(eq(user.id, AUTHOR));
  console.log("massa fictícia removida");
  process.exit(0);
}

await db
  .insert(user)
  .values({
    id: AUTHOR,
    name: "Casos fictícios (demo)",
    email: "casos.ficticios@example.com",
    emailVerified: false,
    createdAt: new Date(),
    updatedAt: new Date(),
    role: "client",
    validationStatus: "approved",
  })
  .onConflictDoNothing();

const casos = [
  ["Trabalhista", "Salvador", "BA", "Fui desligado sem justa causa e não recebi as verbas rescisórias no prazo. Quero entender o que posso cobrar e qual o prazo para reclamar.", 2],
  ["Cível e consumidor", "São Paulo", "SP", "Comprei um produto que apresentou defeito em poucos dias e a loja se recusou a trocar ou devolver o valor. Quais são os meus direitos nesse caso?", 5],
  ["Família e sucessões", "Feira de Santana", "BA", "Preciso de orientação sobre guarda compartilhada e pensão alimentícia após a separação. Queremos formalizar um acordo que proteja as crianças.", 9],
  ["Imobiliário", "Curitiba", "PR", "O contrato de aluguel terminou e o proprietário quer reter toda a caução alegando reparos que já existiam antes. Como devo proceder para contestar?", 27],
  ["Previdenciário", "Fortaleza", "CE", "Tive o benefício por incapacidade negado mesmo com laudos médicos recentes. Quero saber se cabe recurso administrativo ou se é melhor ir à Justiça.", 27],
  ["Criminal", "Belo Horizonte", "MG", "Recebi uma intimação para depor como testemunha em um inquérito e não sei quais são os meus direitos e deveres ao comparecer à delegacia.", 51],
  ["Empresarial", "Goiânia", "GO", "Abri uma pequena empresa com um sócio e queremos formalizar um contrato social que defina cotas, retiradas e o que acontece se um de nós sair.", 54],
  ["Tributário", "Recife", "PE", "Minha empresa recebeu uma notificação fiscal cobrando um imposto que entendemos já ter sido pago. Preciso de orientação para apresentar a defesa.", 75],
  ["Trabalhista", "Vitória da Conquista", "BA", "Trabalho há mais de um ano sem carteira assinada, cumprindo horário fixo e recebendo salário mensal. Quero saber se consigo reconhecer o vínculo.", 80],
  ["Cível e consumidor", "Camaçari", "BA", "Contratei um serviço de reforma que foi abandonado no meio, com parte do valor já paga. Quero entender como cobrar a conclusão ou a devolução.", 99],
] as const;

for (const [area, city, uf, summary, hoursAgo] of casos) {
  await db.insert(casePublications).values({
    authorId: AUTHOR,
    area,
    city,
    uf,
    summary,
    consentVersion: CONSENT_VERSION,
    createdAt: new Date(Date.now() - hoursAgo * 3_600_000),
  });
}
console.log("10 casos fictícios inseridos");
process.exit(0);
