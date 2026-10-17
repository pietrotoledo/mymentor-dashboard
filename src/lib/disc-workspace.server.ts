import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { validarPlano, resultadoSchema, type Avaliacao } from "./disc-workspace";

export async function autorizarDisc(db: SupabaseClient<Database>, userId: string) {
  const { data, error } = await db.from("user_roles").select("role").eq("user_id", userId).eq("role", "admin").maybeSingle();
  if (error || data?.role !== "admin") throw new Error("Acesso restrito ao profissional responsável.");
}
export async function obterRegistroDisc(db: SupabaseClient<Database>, userId: string, id: string) {
  const { data, error } = await db.from("disc_registros").select("*").eq("id", id).eq("owner_id", userId).single();
  if (error || !data) throw new Error("Registro indisponível ou sem permissão.");
  return data;
}
export function validarConteudoDisc(tipo: string, conteudo: Record<string, unknown>, anterior?: Record<string, unknown>) {
  if (tipo === "avaliacao") {
    const a = conteudo as unknown as Avaliacao;
    if (!a.nome?.trim() || !a.instrumento?.nome?.trim() || !a.instrumento.versao || !a.data) throw new Error("Informe nome, data, instrumento e versão.");
    if (a.resultado) resultadoSchema.parse(a.resultado);
    if (anterior?.["resultado"] && JSON.stringify(anterior["resultado"]) !== JSON.stringify(a.resultado)) throw new Error("O resultado original não pode ser alterado. Cadastre uma nova avaliação.");
    if (a.conferido && !a.resultado) throw new Error("Não há resultado para conferir.");
    if (anterior?.["respostas"] && Array.isArray(anterior["respostas"]) && anterior["respostas"].length === 24 && JSON.stringify(anterior["respostas"]) !== JSON.stringify(a.respostas)) throw new Error("Respostas finalizadas não podem ser alteradas.");
  }
  if (tipo === "plano") validarPlano(conteudo);
  if (tipo === "instrumento") {
    if (!conteudo["nome"] || !conteudo["versao"] || !conteudo["instrucoes"] || !["guia-cv-v1", "externo"].includes(String(conteudo["motor"]))) throw new Error("Configuração de instrumento incompleta.");
  }
  return conteudo;
}