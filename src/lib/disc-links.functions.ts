import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { z } from "zod";
import { consentimentoDisc, type Avaliacao, type PlanoConteudo } from "./disc-workspace";
import type { Json } from "@/integrations/supabase/types";

const tokenSchema = z.string().regex(/^[a-f0-9]{64}$/);
export const criarDiscLink = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .inputValidator((i: unknown) => z.object({ id: z.string().uuid(), dias: z.number().int().min(1).max(30) }).parse(i)).handler(async ({ data, context }) => {
    const { autorizarDisc, obterRegistroDisc } = await import("./disc-workspace.server");
    await autorizarDisc(context.supabase, context.userId);
    const r = await obterRegistroDisc(context.supabase, context.userId, data.id);
    const a = r.conteudo as unknown as Avaliacao;
    if (r.tipo !== "avaliacao") throw new Error("Avaliação inválida.");
    if (!a.instrumento.autorizado || a.instrumento.motor !== "guia-cv-v1") throw new Error("Aplicação aguardando configuração do instrumento autorizado.");
    const bytes = crypto.getRandomValues(new Uint8Array(32));
    const token = Array.from(bytes, b => b.toString(16).padStart(2, "0")).join("");
    const expires_at = new Date(Date.now() + data.dias * 86400000).toISOString();
    const { error } = await context.supabase.from("disc_acessos").upsert({ avaliacao_id: data.id, owner_id: context.userId, token, expires_at, revoked: false }, { onConflict: "avaliacao_id" });
    if (error) throw new Error("Não foi possível gerar o link seguro.");
    return { token, expires_at };
  });

export const revogarDiscLink = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((i: unknown) => z.object({ id: z.string().uuid() }).parse(i)).handler(async ({ data, context }) => {
  const { autorizarDisc } = await import("./disc-workspace.server"); await autorizarDisc(context.supabase, context.userId);
  const { error } = await context.supabase.from("disc_acessos").update({ revoked: true }).eq("avaliacao_id", data.id).eq("owner_id", context.userId);
  if (error) throw new Error("Não foi possível revogar o link."); return { ok: true };
});

export const obterDiscLink = createServerFn({ method: "POST" }).inputValidator((i: unknown) => z.object({ token: tokenSchema }).parse(i)).handler(async ({ data }) => {
  const { acessarDiscToken } = await import("./disc-links.server");
  const { avaliacao } = await acessarDiscToken(data.token);
  const a = avaliacao.conteudo as unknown as Avaliacao;
  return { nome: a.nome.split(" ")[0], instrucoes: a.instrumento.instrucoes, instrumento: a.instrumento.nome, versao: a.instrumento.versao, voltar: a.instrumento.voltar, contexto: a.contexto, objetivo: a.objetivo, status: a.status, respostas: a.resultado ? [] : a.respostas, consentimento: !!a.consentimento };
});

export const salvarDiscRespostasLink = createServerFn({ method: "POST" }).inputValidator((i: unknown) => z.object({ token: tokenSchema, consentimento: z.literal(true), finalizar: z.boolean(), respostas: z.array(z.object({ bloco: z.number().int().min(1).max(24), mais: z.enum(["A","B","C","D"]).nullable(), menos: z.enum(["A","B","C","D"]).nullable() })).max(24) }).parse(i)).handler(async ({ data }) => {
  const { acessarDiscToken } = await import("./disc-links.server");
  const { avaliacao, db } = await acessarDiscToken(data.token);
  const a = avaliacao.conteudo as unknown as Avaliacao;
  if (a.resultado) throw new Error("Este teste já foi finalizado.");
  if (new Set(data.respostas.map(r => r.bloco)).size !== data.respostas.length || data.respostas.some(r => r.mais && r.mais === r.menos)) throw new Error("Respostas inválidas.");
  let resultado = null;
  if (data.finalizar) {
    const { calcularPerfis, validarRespostas } = await import("./disc-motor");
    const { natural, adaptado } = calcularPerfis(validarRespostas(data.respostas));
    resultado = { original: null, natural, adaptado, escalaMin: 0, escalaMax: 100, unidade: "pontos do guia", classificacao: "", fontes: "24 respostas · motor guia-cv-v1", pendencias: "Aguardando conferência profissional.", textoOriginal: "" };
  }
  const novo = { ...a, respostas: data.respostas, consentimento: a.consentimento ?? { texto: consentimentoDisc, em: new Date().toISOString() }, status: data.finalizar ? "Aguardando revisão" : "Em andamento", resultado };
  const { error, data: rows } = await db.from("disc_registros").update({ conteudo: novo as unknown as Json }).eq("id", avaliacao.id).eq("owner_id", avaliacao.owner_id).eq("revisao", avaliacao.revisao).select("id");
  if (error || !rows?.length) throw new Error("Não foi possível salvar; tente novamente após recarregar.");
  return { finalizado: data.finalizar };
});

export const obterDiscPlanoLink = createServerFn({ method: "POST" }).inputValidator((i: unknown) => z.object({ token: tokenSchema }).parse(i)).handler(async ({ data }) => {
  const { acessarDiscToken } = await import("./disc-links.server");
  const { avaliacao, db } = await acessarDiscToken(data.token);
  const { data: rows, error } = await db.from("disc_registros").select("conteudo,created_at,revisao").eq("parent_id", avaliacao.id).eq("owner_id", avaliacao.owner_id).eq("tipo", "plano").order("created_at", { ascending: false });
  if (error) throw new Error("Não foi possível consultar o plano.");
  const plano = rows?.find(r => (r.conteudo as unknown as PlanoConteudo).status === "aprovado");
  if (!plano) throw new Error("Ainda não há plano aprovado disponível.");
  const a = avaliacao.conteudo as unknown as Avaliacao;
  return { nome: a.nome.split(" ")[0], plano: plano.conteudo as unknown as PlanoConteudo, data: plano.created_at };
});