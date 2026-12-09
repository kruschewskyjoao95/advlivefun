import { findIdentifiers, type IdentifierCategory } from "./compliance";

// Limites e prazos do produto. Sem acesso a banco: tudo testável.
export const MAX_SUMMARY = 300;
export const MIN_SUMMARY = 20;
export const MAX_MESSAGE = 2000;
export const MAX_CONTACTS = 2;
export const MAX_ACTIVE_PUBLICATIONS = 2;
export const MAX_PUBLICATIONS_PER_30_DAYS = 2;
export const TEST_CREDITS = 5;
export const TOTAL_SILENCE_DAYS = 30;
export const RETENTION_DAYS = 90;
export const PURGE_WARNING_DAYS = 15;
export const FAREWELL_DEFAULT =
  "Obrigado pelo contato. Decidi encerrar esta conversa por aqui.";

export const UFS = [
  "AC","AL","AP","AM","BA","CE","DF","ES","GO","MA","MT","MS","MG",
  "PA","PB","PR","PE","PI","RJ","RN","RS","RO","RR","SC","SP","SE","TO",
] as const;

const DAY = 86_400_000;

// Link não entra no resumo público do feed; no chat privado é livre para
// não bloquear fontes oficiais (ex.: planalto.gov.br) nem punir troca de contato.
const LINK =
  /\b(?:https?:\/\/|www\.)\S+|\b[\w-]+(?:\.[\w-]+)*\.(?:com|net|org|br|io|app|co|me|xyz|info|dev|ly|gov)(?:\/\S*)?\b/i;

export function hasLink(text: string) {
  // E-mail é contato, não link: sai antes para não ser lido como domínio.
  return LINK.test(text.replace(/[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g, " "));
}

/** Motivo para o resumo público: qualquer identificador ou link. */
export function summaryViolations(text: string) {
  const categories: (IdentifierCategory | "Link")[] = [...findIdentifiers(text)];
  if (hasLink(text)) categories.push("Link");
  return categories;
}

/** null quando pode publicar; senão a mensagem para a pessoa. */
export function publicationLimit(input: {
  activeCount: number;
  sameAreaActive: number;
  last30Days: number;
}) {
  if (input.sameAreaActive > 0) {
    return "Você já tem uma publicação ativa nesta área. Encerre a atual antes de publicar outra.";
  }
  if (input.activeCount >= MAX_ACTIVE_PUBLICATIONS) {
    return `Limite de ${MAX_ACTIVE_PUBLICATIONS} publicações ativas ao mesmo tempo.`;
  }
  if (input.last30Days >= MAX_PUBLICATIONS_PER_30_DAYS) {
    return `Limite de ${MAX_PUBLICATIONS_PER_30_DAYS} publicações a cada 30 dias.`;
  }
  return null;
}

/**
 * Datas-limite de retenção das conversas (90 dias, alinhado ao ROADMAP):
 * antes de `warn` avisa os dois; antes de `purge` apaga.
 */
export function retentionCutoffs(now: Date) {
  const purge = addDays(now, -RETENTION_DAYS);
  return { purge, warn: addDays(purge, PURGE_WARNING_DAYS) };
}

export function addDays(date: Date, days: number) {
  return new Date(date.getTime() + days * DAY);
}

export function onlyDigits(value: string) {
  return value.replace(/\D/g, "");
}

export function isValidCpf(value: string) {
  const cpf = onlyDigits(value);
  if (cpf.length !== 11 || /^(\d)\1{10}$/.test(cpf)) return false;
  for (const size of [9, 10]) {
    let sum = 0;
    for (let i = 0; i < size; i++) sum += Number(cpf[i]) * (size + 1 - i);
    const digit = (sum * 10) % 11 % 10;
    if (digit !== Number(cpf[size])) return false;
  }
  return true;
}

export function isValidPhone(value: string) {
  const digits = onlyDigits(value);
  // 10 ou 11 dígitos com DDD; 12 ou 13 com o +55.
  return digits.length >= 10 && digits.length <= 13;
}

export function isValidOab(number: string, uf: string) {
  return /^\d{1,6}$/.test(onlyDigits(number)) && (UFS as readonly string[]).includes(uf);
}
