import { z } from "zod";

export const fatores = ["D", "I", "S", "C"] as const;
export const limitesDisc = "Este material descreve tendências comportamentais e apoia o desenvolvimento pessoal e profissional. Não constitui diagnóstico clínico e deve ser interpretado considerando o instrumento utilizado e o contexto da pessoa.";
export const consentimentoDisc = "Autorizo o uso das minhas respostas para acompanhamento comportamental pelo profissional responsável. A interpretação assistida por Lovable AI utiliza apenas os resultados e o contexto necessários, após conferência profissional. Posso solicitar exportação ou exclusão dos meus dados.";
export const pontosSchema = z.object({ D: z.number().nullable(), I: z.number().nullable(), S: z.number().nullable(), C: z.number().nullable() }).strict();
export const resultadoSchema = z.object({
  escalaMin: z.number(), escalaMax: z.number(), unidade: z.string(),
  original: pontosSchema.nullable(), natural: pontosSchema.nullable(), adaptado: pontosSchema.nullable(),
  classificacao: z.string(), fontes: z.string(), pendencias: z.string(), textoOriginal: z.string(),
}).strict().refine(r => r.escalaMax > r.escalaMin, "A escala máxima deve ser maior que a mínima.")
  .refine(r => [r.original, r.natural, r.adaptado].every(p => !p || fatores.every(f => p[f] === null || (Number.isFinite(p[f]) && Number(p[f]) >= r.escalaMin && Number(p[f]) <= r.escalaMax))), "Há valores fora da escala original.");
export type ResultadoOriginal = z.infer<typeof resultadoSchema>;
export type Instrumento = { nome: string; fornecedor: string; versao: string; instrucoes: string; autorizado: boolean; voltar: boolean; motor: "guia-cv-v1" | "externo" };
export type Avaliacao = {
  nome: string; contato: string; responsavel: string; termo: "cliente" | "paciente"; data: string;
  objetivo: string; contexto: string; dificuldades: string; instrumento: Instrumento;
  origem: string; status: string; consentimento: { texto: string; em: string } | null;
  respostas: Array<{ bloco: number; mais: string | null; menos: string | null }>;
  resultado: ResultadoOriginal | null; conferido: boolean; observacoes: string; comentarios: string;
  prioridades: string; revisaoEm: string; arquivo: string | null; arquivoNome: string;
};
export const acaoSchema = z.object({
  objetivo: z.string(), comportamento: z.string(), passos: z.string(), frequencia: z.string(),
  prazo: z.string(), responsavel: z.string(), indicador: z.string(), evidencia: z.string(), revisao: z.string(),
  fase: z.string(), status: z.enum(["pendente", "em andamento", "concluída"]),
}).strict();
export const planoSchema = z.object({ foco: z.string(), prioridades: z.array(z.string()), acoes: z.array(acaoSchema), limites: z.string() }).strict();
export type PlanoConteudo = z.infer<typeof planoSchema> & { dias: 30 | 60; status: "rascunho" | "aprovado"; aprovadoEm?: string; responsavel?: string };
export const analiseSchema = z.object({
  resumo: z.string(), dados_observados: z.array(z.string()), interpretacoes: z.array(z.string()),
  hipoteses: z.array(z.string()), forcas: z.array(z.string()), atencao: z.array(z.string()),
  comunicacao: z.string(), decisao: z.string(), organizacao: z.string(), equipe: z.string(), pressao: z.string(),
  lideranca: z.string(), exemplos: z.array(z.string()), perguntas: z.array(z.string()),
  prioridades: z.array(z.string()), recomendacoes: z.array(z.string()), limites: z.string(), respostas: z.string(),
}).strict();
export type AnaliseConteudo = z.infer<typeof analiseSchema> & { status: "rascunho" | "aprovado"; responsavel?: string; aprovadoEm?: string };
export type Registro = { id: string; owner_id: string; cliente_id: string | null; parent_id: string | null; tipo: string; conteudo: unknown; revisao: number; created_at: string; updated_at: string };
export function perfilEquilibrado(p: z.infer<typeof pontosSchema>) {
  const valores = fatores.filter(f => p[f] !== null);
  if (valores.length !== 4) return "Dados incompletos";
  const max = Math.max(...valores.map(f => Number(p[f])));
  const altos = valores.filter(f => p[f] === max);
  return altos.length > 1 ? `Equilibrado / empate: ${altos.join(" / ")}` : `Maior valor observado: ${altos[0]}`;
}
export function progressoAcoes(acoes: Array<{ status: string }>) {
  return acoes.length ? Math.round(100 * acoes.filter(a => a.status === "concluída").length / acoes.length) : 0;
}
export function comparaveis(a: Avaliacao, b: Avaliacao) {
  return a.instrumento.nome === b.instrumento.nome && a.instrumento.fornecedor === b.instrumento.fornecedor && a.instrumento.versao === b.instrumento.versao && !!a.resultado && !!b.resultado && a.resultado.escalaMin === b.resultado.escalaMin && a.resultado.escalaMax === b.resultado.escalaMax && a.resultado.unidade === b.resultado.unidade;
}
export function validarPlano(p: unknown) {
  const plano = planoSchema.parse(p);
  if (plano.prioridades.length > 3 || plano.acoes.length > 3 || !plano.acoes.length) throw new Error("O plano deve conter de uma a três ações e até três prioridades.");
  return plano;
}
export const instrumentoInicial: Instrumento = { nome: "DISC — Crescimento de Verdade", fornecedor: "Guia fornecido pelo mentor", versao: "1", instrucoes: "Em cada um dos 24 grupos, escolha uma opção MAIS e outra MENOS. Não marque a mesma opção nos dois campos. Responda considerando o contexto definido para esta avaliação.", autorizado: false, voltar: true, motor: "guia-cv-v1" };