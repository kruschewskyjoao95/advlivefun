export const COMPLIANCE_POLICY_VERSION = "oab-publicidade-v3";

// Vale tanto na 1ª abordagem quanto nas respostas do advogado:
// promessa de resultado, desconto/promoção, urgência e autoengrandecimento.
const replyProhibitedExpressions = [
  /\bgarant(?:imos|ido|ida|e)\b/i,
  /\b\d+\s?%\s*(?:de\s*)?(?:sucesso|ganhos?|certeza|êxito|exito)\b/i,
  /\b(?:ganhamos|vencemos)\s+(?:todos?|qualquer)/i,
  /\bcausa\s+ganha\b/i,
  /\b(?:desconto|promo[cç][aã]o|menor\s+pre[cç]o)\b/i,
  /\b(?:ligue\s+agora|contrate\s+agora|vagas\s+limitadas)\b/i,
  /\b(?:melhor|n[ºo]\.?1|n[uú]mero\s+um)\s+(?:advogad|profissional)/i,
];

// Vale apenas na 1ª abordagem / perfil público (evita bloquear termos legítimos
// de atendimento como "justiça gratuita", "R$ 5000" ou "parcelamento do débito").
const firstApproachProhibitedExpressions = [
  /\b(?:consulta|atendimento|an[aá]lise|avalia[cç][aã]o|orienta[cç][aã]o|servi[cç]o)\s+gratuit[oa]s?\b/i,
  /\b(?:gr[aá]tis|sem\s+custo|sem\s+compromisso)\b/i,
  /\bparcela(?:mos|mento\s+d[eo]s?\s+honor[aá]rios)\b/i,
  /\b(?:ad\s+exitum|s[oó]\s+paga\s+se\s+ganhar)\b/i,
];

const prohibitedExpressions = [
  ...replyProhibitedExpressions,
  ...firstApproachProhibitedExpressions,
];

export type ProfileComplianceResult =
  | { approved: true; violations: [] }
  | { approved: false; violations: string[] };

function checkExpressions(
  text: string,
  expressions: readonly RegExp[],
): ProfileComplianceResult {
  const violations = expressions
    .filter((expression) => expression.test(text))
    .map(() => "O texto contém linguagem promocional ou promessa vedada.");

  return violations.length === 0
    ? { approved: true, violations: [] }
    : { approved: false, violations: [...new Set(violations)] };
}

/** Validação rígida para perfil público e primeira abordagem (Provimento 205/2021). */
export function validateInformativeProfile(
  text: string,
): ProfileComplianceResult {
  return checkExpressions(text, prohibitedExpressions);
}

/** Validação para respostas do advogado no chat privado (não bloqueia conversa sobre honorários ou valores do caso). */
export function validateLawyerReply(text: string): ProfileComplianceResult {
  return checkExpressions(text, replyProhibitedExpressions);
}

export type ChargePurpose = "platform_subscription" | "legal_fees";

export function assertPlatformCharge(purpose: ChargePurpose) {
  if (purpose !== "platform_subscription") {
    throw new Error(
      "A plataforma não pode cobrar, reter ou repassar honorários advocatícios.",
    );
  }
}

// Atalho: endereço residencial não é detectado por gerar falso positivo;
// revisar quando houver caso real sinalizado.
// Ordem importa: processo vem primeiro para não ser relido como telefone ou CPF.
const identifierPatterns = {
  "Número de processo": [
    /\d{7}-?\d{2}\.?\d{4}\.?\d\.?\d{2}\.?\d{4}/g,
    /\b(?:protocolo|processo)\s*n?[º°.]?\s*\d[\d./-]{5,}/gi,
  ],
  CPF: [/\b\d{3}\.?\d{3}\.?\d{3}-?\d{2}\b/g],
  Documento: [/\b\d{2}\.\d{3}\.\d{3}\/\d{4}-\d{2}\b/g],
  Telefone: [/\b(?:\+55\s?)?\(?\d{2}\)?\s?\d{4,5}-?\d{4}\b/g],
  "E-mail": [/[\w.+-]+@[\w-]+\.[\w-]+(?:\.[\w-]+)?/g],
} as const;

export type IdentifierCategory = keyof typeof identifierPatterns;

/** Devolve as categorias encontradas; nunca o valor detectado. */
export function findIdentifiers(text: string): IdentifierCategory[] {
  const found: IdentifierCategory[] = [];

  for (const [category, patterns] of Object.entries(identifierPatterns) as [
    IdentifierCategory,
    readonly RegExp[],
  ][]) {
    const hit = patterns.find((pattern) => pattern.test(text));
    if (!hit) continue;
    found.push(category);
    // Apaga o que já foi classificado para o próximo padrão.
    for (const pattern of patterns) text = text.replace(pattern, " ");
  }

  return found;
}

export function identifierViolation(
  category: IdentifierCategory,
  place = "no resumo público",
) {
  return `${category} não é permitido ${place}.`;
}
