export const COMPLIANCE_POLICY_VERSION = "oab-publicidade-v1";

const prohibitedExpressions = [
  /\bgarant(?:imos|ido|ida|e)\b/i,
  /\b\d+\s?%\s*(?:de\s*)?(?:sucesso|ganhos?)\b/i,
  /\b(?:ganhamos|vencemos)\s+(?:todos?|qualquer)/i,
  /\b(?:desconto|promo[cç][aã]o|menor\s+pre[cç]o)\b/i,
  /\b(?:ligue\s+agora|contrate\s+agora|vagas\s+limitadas)\b/i,
  /\b(?:melhor|n[ºo]\.?1|n[uú]mero\s+um)\s+(?:advogad|profissional)/i,
];

export type ProfileComplianceResult =
  | { approved: true; violations: [] }
  | { approved: false; violations: string[] };

export function validateInformativeProfile(
  text: string,
): ProfileComplianceResult {
  const violations = prohibitedExpressions
    .filter((expression) => expression.test(text))
    .map(() => "O texto contém linguagem promocional ou promessa vedada.");

  return violations.length === 0
    ? { approved: true, violations: [] }
    : { approved: false, violations: [...new Set(violations)] };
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
