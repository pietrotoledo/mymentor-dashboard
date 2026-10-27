import { GRUPOS, calcularPerfis, type Letra } from "./disc-motor.ts";
export type FatorDisc = "D" | "I" | "S" | "C";

export interface OpcaoDisc {
  id: string;
  texto: string;
  fatorMais: FatorDisc;
  fatorMenos: FatorDisc;
  pesoMais: number;
  pesoMenos: number;
}

export interface QuestaoDisc {
  numero: number;
  opcoes: [OpcaoDisc, OpcaoDisc, OpcaoDisc, OpcaoDisc];
}

export interface RespostaDisc {
  questao: number;
  mais: string;
  menos: string;
}

export interface PontuacaoDisc {
  D: number;
  I: number;
  S: number;
  C: number;
}

export interface ResultadoDisc {
  natural: PontuacaoDisc;
  adaptado: PontuacaoDisc;
  diferencas: PontuacaoDisc;
  predominante: FatorDisc;
  secundario: FatorDisc;
}

export interface AnaliseDisc {
  id: string;
  clienteId: string;
  data: string;
  respostas: RespostaDisc[];
  resultado: ResultadoDisc;
  leituraConsultor: string;
  relatorio?: string;
  dossie?: string;
  plano?: string;
  origem?: string;
}


// Questionário oficial Crescimento de Verdade (24 grupos, opções A–D).
export const QUESTOES_DISC: QuestaoDisc[] = GRUPOS.map((textos, i) => ({
  numero: i + 1,
  opcoes: textos.map((texto, j) => ({ id: "ABCD"[j]!, texto, fatorMais: "D", fatorMenos: "D", pesoMais: 0, pesoMenos: 0 })) as QuestaoDisc["opcoes"],
}));
export const TOTAL_ETAPAS_DISC = 24;
export const DISC_CONFIGURADO = QUESTOES_DISC.length === TOTAL_ETAPAS_DISC;

export const FATORES_DISC: Array<{
  id: FatorDisc;
  nome: string;
  descricao: string;
  classe: string;
}> = [
  { id: "D", nome: "Dominância", descricao: "Resultado, decisão e assertividade", classe: "bg-destructive" },
  { id: "I", nome: "Influência", descricao: "Comunicação, persuasão e entusiasmo", classe: "bg-accent" },
  { id: "S", nome: "Estabilidade", descricao: "Constância, paciência e cooperação", classe: "bg-chart-3" },
  { id: "C", nome: "Conformidade", descricao: "Análise, precisão e qualidade", classe: "bg-primary" },
];

export function classificarDiferenca(valor: number) {
  const v = Math.abs(valor);
  if (v <= 10) return "Oscilação comum";
  if (v <= 19) return "Adaptação consciente";
  return "Distorção comportamental";
}

export function montarResultado(natural: PontuacaoDisc, adaptado: PontuacaoDisc): ResultadoDisc {
  const ordem = (["D", "I", "S", "C"] as FatorDisc[]).sort((a, b) => natural[b] - natural[a]);
  return {
    natural, adaptado,
    diferencas: { D: adaptado.D - natural.D, I: adaptado.I - natural.I, S: adaptado.S - natural.S, C: adaptado.C - natural.C },
    predominante: ordem[0]!, secundario: ordem[1]!,
  };
}

/** Distorção: distância ≥ 20 em algum fator ou fator mais alto diferente entre natural e adaptado. */
export function temDistorcao(r: ResultadoDisc) {
  const topo = (p: PontuacaoDisc) => (["D", "I", "S", "C"] as FatorDisc[]).sort((a, b) => p[b] - p[a])[0];
  return (["D", "I", "S", "C"] as FatorDisc[]).some((f) => Math.abs(r.adaptado[f] - r.natural[f]) >= 20) || topo(r.natural) !== topo(r.adaptado);
}

export function calcularDisc(respostas: RespostaDisc[]): ResultadoDisc {
  if (respostas.length !== TOTAL_ETAPAS_DISC) throw new Error("O teste precisa ter 24 respostas completas.");
  const { natural, adaptado } = calcularPerfis(
    respostas.map((r) => ({ bloco: r.questao, mais: r.mais as Letra, menos: r.menos as Letra })),
  );
  return montarResultado(natural, adaptado);
}

const STORAGE_KEY = "mentoria-disc-v1";

export function lerAnalisesDisc(): AnaliseDisc[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as AnaliseDisc[]) : [];
  } catch {
    return [];
  }
}

export function salvarAnalisesDisc(analises: AnaliseDisc[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(analises));
}
