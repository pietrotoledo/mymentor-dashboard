// Motor DISC — Crescimento de Verdade. Tabelas copiadas literalmente do guia oficial.
// Cálculo determinístico, sem IA. Não altere valores sem nova versão do guia.
export type Fator = "D" | "I" | "S" | "C";
export type Letra = "A" | "B" | "C" | "D";
export const LETRAS: Letra[] = ["A", "B", "C", "D"];
export const FATORES: Fator[] = ["D", "I", "S", "C"];

// Grupo 1 = posição 0. Ordem das opções: A, B, C, D.
export const GRUPOS: string[][] = [
  ["Amável, trata bem as pessoas", "Convence com facilidade", "Discreto, sem vaidade", "Criativo, foge do comum"],
  ["Cativante, agrada quem está perto", "Colaborativo, prefere concordar", "Teimoso, quer vencer", "Manso, se ajusta fácil"],
  ["Segue bem quem conduz", "Fala na lata, provoca", "Fiel, comprometido", "Carismático, querido"],
  ["Aberto a ideias novas", "Prestativo, gosta de servir", "Independente, firme nas decisões", "Animado, leve, bem-humorado"],
  ["Brincalhão, de espírito leve", "Exato, detalhista", "Ousado, determinado", "Sereno, de humor estável"],
  ["Gosta de vencer", "Afetuoso, cuida dos outros", "Expansivo, ama se divertir", "Busca equilíbrio e harmonia"],
  ["Exigente, difícil de contentar", "Disciplinado, cumpre o que pedem", "Insistente, não desiste", "Divertido, faz graça"],
  ["Destemido, encara", "Contagia e motiva os outros", "Cede fácil, foge de briga", "Acanhado, quieto, receoso"],
  ["Gosta de gente por perto", "Paciente, tolerante", "Se vira sozinho", "Recolhido, quieto"],
  ["Arrisca, gosta de aventura", "Acolhe sugestões", "Caloroso, simpático", "Equilibrado, evita exageros"],
  ["Comunicativo, fala muito", "Contido, pouco expansivo", "Metódico, tradicional", "Firme, assertivo"],
  ["Fala bem, com elegância", "Gosta de desafio e de risco", "Diplomático, sabe lidar com gente", "Contente, à vontade"],
  ["Combativo, focado na tarefa", "Festeiro, extrovertido", "Inocente, fácil de ser usado", "Preocupado, medroso"],
  ["Desconfiado, cauteloso", "Decidido, não recua", "Passa segurança, convence", "Educado, gosta de agradar"],
  ["Ambicioso, empolgado", "Ansioso, sem paciência", "Conciliador, busca aceitação", "Cheio de energia, alegre"],
  ["Seguro de si", "Sensível, compassivo", "Tolerante, aceita diferenças", "Direto, objetivo, incisivo"],
  ["Autocontrolado, disciplinado", "Generoso, divide o que tem", "Expressivo, gesticula muito", "Não aceita perder"],
  ["Digno de admiração", "Solícito, amigo", "Conformado, desiste de lutar", "Forte, poderoso"],
  ["Respeitoso, considera os outros", "Desbravador, inovador", "Otimista, vê o lado bom", "Disponível, complacente"],
  ["Gosta de discutir, polêmico", "Flexível, se adapta", "Calmo, observa sem pressa", "Despreocupado, descomplicado"],
  ["Confia nos outros", "Satisfeito, em paz", "Convicto, não admite dúvida", "Tranquilo, sossegado"],
  ["Gosta de estar entre pessoas", "Culto, bem informado", "Energético, vigoroso", "Compreensivo, paciente"],
  ["Boa companhia", "Preciso, certeiro", "Opina abertamente", "Reservado, discreto"],
  ["Inquieto, não sossega", "Amável, sociável", "Popular, muito querido", "Organizado, claro, metódico"],
];

// Cada texto de 4 caracteres = fator das opções A, B, C, D do grupo. "." = não soma.
const PONTOS_MAIS = [
  "SIC.", "ICD.", ".DSI", "CS.I", ".C.S", "DS..", ".SDI", "DI..",
  "ISDC", "DC.S", "IS.D", ".DCS", "DIS.", "CDIS", "S.C.", "I..D",
  "CS.D", "IS.D", "CDIS", "DC.I", "S.DC", "I.DS", "ICD.", "DSIC",
];

const PONTOS_MENOS = [
  "S.CD", "ICDS", "CD.I", ".SDI", "ICDS", "DSIC", "C.DI", "..SC",
  "ISDC", "D.IS", "IS.D", "ID.S", ".ISC", "C.I.", "..CD", ".SCD",
  ".SID", "..CD", ".DIS", "D.SI", "ISDC", "ICDS", "I.DS", "DSIC",
];

// Curvas de conversão: posição = quantidade de escolhas no fator (0 a 21) → nota 0–100.
const CURVAS: Record<"postura" | "essencia", Record<Fator, number[]>> = {
  postura: {
    D: [5, 15, 24, 34, 38, 43, 48, 54, 59, 65, 74, 76, 79, 83, 85, 94, 97, 97, 97, 97, 100, 100],
    I: [8, 20, 35, 43, 57, 68, 73, 82, 87, 91, 96, 96, 96, 96, 96, 96, 96, 100, 100, 100, 100, 100],
    S: [11, 21, 30, 38, 45, 55, 60, 77, 75, 79, 85, 89, 96, 96, 96, 96, 96, 96, 96, 100, 100, 100],
    C: [0, 16, 30, 40, 55, 66, 73, 85, 87, 97, 97, 97, 97, 97, 97, 100, 100, 100, 100, 100, 100, 100],
  },
  essencia: {
    D: [100, 87, 75, 67, 60, 54, 47, 42, 40, 32, 28, 25, 22, 11, 8, 5, 15, 5, 5, 5, 5, 2],
    I: [100, 86, 75, 67, 55, 47, 37, 28, 22, 15, 10, 8, 8, 8, 8, 8, 8, 8, 8, 0, 0, 0],
    S: [100, 97, 85, 75, 68, 60, 53, 42, 37, 28, 23, 16, 8, 5, 5, 5, 5, 5, 5, 2, 2, 2],
    C: [100, 97, 83, 75, 66, 58, 52, 45, 38, 33, 23, 15, 7, 5, 5, 5, 0, 0, 0, 0, 0, 0],
  },
};

export interface Resposta {
  bloco: number; // 1 a 24
  mais: Letra | null;
  menos: Letra | null;
}

export type Perfil = Record<Fator, number>;

function fatorDa(tabela: string[], bloco: number, letra: Letra | null): Fator | null {
  if (!letra) return null;
  const f = tabela[bloco - 1]?.[LETRAS.indexOf(letra)];
  return f && f !== "." ? (f as Fator) : null;
}

const zerado = (): Perfil => ({ D: 0, I: 0, S: 0, C: 0 });
const faixa = (n: number) => Math.min(21, Math.max(0, Math.round(n)));

export function calcularPerfis(respostas: Resposta[]): { natural: Perfil; adaptado: Perfil } {
  const somaMais = zerado();
  const somaMenos = zerado();
  for (const r of respostas) {
    const fm = fatorDa(PONTOS_MAIS, r.bloco, r.mais);
    if (fm) somaMais[fm]++;
    const fn = fatorDa(PONTOS_MENOS, r.bloco, r.menos);
    if (fn) somaMenos[fn]++;
  }
  const adaptado = zerado();
  const natural = zerado();
  for (const f of FATORES) {
    adaptado[f] = CURVAS.postura[f][faixa(somaMais[f])]!;
    natural[f] = CURVAS.essencia[f][faixa(somaMenos[f])]!;
  }
  return { natural, adaptado };
}

/** Valida 24 respostas completas, uma por bloco, com Mais ≠ Menos. */
export function validarRespostas(entrada: unknown): Resposta[] {
  if (!Array.isArray(entrada) || entrada.length !== GRUPOS.length) throw new Error("O teste precisa ter 24 respostas completas.");
  const vistos = new Set<number>();
  return entrada.map((r) => {
    const o = r as Record<string, unknown>;
    const bloco = Number(o["bloco"]);
    const mais = o["mais"] as Letra;
    const menos = o["menos"] as Letra;
    if (!Number.isInteger(bloco) || bloco < 1 || bloco > 24 || vistos.has(bloco)) throw new Error("Bloco inválido.");
    if (!LETRAS.includes(mais) || !LETRAS.includes(menos) || mais === menos) throw new Error(`Resposta inválida no grupo ${bloco}.`);
    vistos.add(bloco);
    return { bloco, mais, menos };
  });
}

export const linha = (p: Perfil) => FATORES.map((f) => `${f}=${Math.round(p?.[f] ?? 0)}`).join(" | ");

export const distancias = (nat: Perfil, ada: Perfil) =>
  FATORES.map((f) => {
    const n = Math.round(nat?.[f] ?? 0);
    const a = Math.round(ada?.[f] ?? 0);
    const d = a - n;
    return `${f}: ${n} → ${a} (${d >= 0 ? "+" : ""}${d})`;
  }).join("\n");
