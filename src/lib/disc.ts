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
  origem?: string;
}

// A configuração permanece vazia até a inclusão da tabela original citada no prompt.
// Nenhuma questão, peso ou pontuação é inferida pelo sistema ou por IA.
export const QUESTOES_DISC: QuestaoDisc[] = [];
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
  if (valor <= 10) return "Variação natural";
  if (valor <= 19) return "Adaptação relevante";
  return "Adaptação elevada";
}

export function calcularDisc(
  respostas: RespostaDisc[],
  questoes: QuestaoDisc[] = QUESTOES_DISC,
): ResultadoDisc {
  if (questoes.length !== TOTAL_ETAPAS_DISC) {
    throw new Error("A tabela original do DISC ainda não foi configurada.");
  }
  if (respostas.length !== TOTAL_ETAPAS_DISC) {
    throw new Error("O teste precisa ter 24 respostas completas.");
  }

  const natural: PontuacaoDisc = { D: 0, I: 0, S: 0, C: 0 };
  const adaptado: PontuacaoDisc = { D: 0, I: 0, S: 0, C: 0 };

  respostas.forEach((resposta) => {
    const questao = questoes.find((item) => item.numero === resposta.questao);
    const mais = questao?.opcoes.find((item) => item.id === resposta.mais);
    const menos = questao?.opcoes.find((item) => item.id === resposta.menos);
    if (!questao || !mais || !menos || mais.id === menos.id) {
      throw new Error(`Resposta inválida na etapa ${resposta.questao}.`);
    }
    adaptado[mais.fatorMais] += mais.pesoMais;
    natural[menos.fatorMenos] += menos.pesoMenos;
  });

  // A base original deverá fornecer valores já normalizados de 0 a 100.
  const validar = (pontos: PontuacaoDisc) => {
    Object.values(pontos).forEach((valor) => {
      if (valor < 0 || valor > 100) throw new Error("A tabela DISC gerou um valor fora da faixa de 0 a 100.");
    });
  };
  validar(natural);
  validar(adaptado);

  const ordem = (Object.keys(natural) as FatorDisc[]).sort((a, b) => natural[b] - natural[a]);
  const predominante = ordem[0];
  const secundario = ordem[1];
  if (!predominante || !secundario) throw new Error("Não foi possível identificar a predominância.");

  return {
    natural,
    adaptado,
    diferencas: {
      D: Math.abs(natural.D - adaptado.D),
      I: Math.abs(natural.I - adaptado.I),
      S: Math.abs(natural.S - adaptado.S),
      C: Math.abs(natural.C - adaptado.C),
    },
    predominante,
    secundario,
  };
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
