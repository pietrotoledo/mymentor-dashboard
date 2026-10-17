import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import type { Json } from "@/integrations/supabase/types";
import { z } from "zod";

const id = z.string().uuid();
export const listarDiscWorkspace = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  const { autorizarDisc } = await import("./disc-workspace.server");
  await autorizarDisc(context.supabase, context.userId);
  const { data, error } = await context.supabase.from("disc_registros").select("*").eq("owner_id", context.userId).neq("tipo", "controle_ia").order("created_at", { ascending: false });
  if (error) throw new Error("Não foi possível carregar o histórico na nuvem.");
  return data ?? [];
});
export const salvarDiscRegistro = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => z.object({ id, tipo: z.enum(["avaliacao", "instrumento", "analise", "plano", "checkin"]), clienteId: z.string().max(80).nullable(), parentId: id.nullable(), conteudo: z.record(z.unknown()), revisao: z.number().int().optional() }).parse(input))
  .handler(async ({ data, context }) => {
    const { autorizarDisc, obterRegistroDisc, validarConteudoDisc } = await import("./disc-workspace.server");
    await autorizarDisc(context.supabase, context.userId);
    if (JSON.stringify(data.conteudo).length > 300000) throw new Error("Registro muito grande.");
    const { data: antigo } = await context.supabase.from("disc_registros").select("*").eq("id", data.id).eq("owner_id", context.userId).maybeSingle();
    if (antigo && (antigo.tipo !== data.tipo || antigo.cliente_id !== data.clienteId || antigo.parent_id !== data.parentId)) throw new Error("A vinculação original não pode ser alterada.");
    if (data.parentId) {
      const parent = await obterRegistroDisc(context.supabase, context.userId, data.parentId);
      if (parent.cliente_id !== data.clienteId) throw new Error("Avaliação e cliente incompatíveis.");
    }
    validarConteudoDisc(data.tipo, data.conteudo, antigo?.conteudo as Record<string, unknown> | undefined);
    if (data.tipo === "analise" && !antigo) throw new Error("Gere a análise a partir de uma avaliação conferida.");
    if (data.tipo === "plano" && data.conteudo["status"] === "aprovado" && !(data.conteudo["acoes"] as Array<Record<string, unknown>>)?.every(a => a["objetivo"] && a["comportamento"] && a["indicador"] && a["prazo"] && a["responsavel"] && a["revisao"])) throw new Error("Complete objetivos, práticas, indicadores, responsáveis, prazos e revisões antes de aprovar.");
    const row = { id: data.id, owner_id: context.userId, cliente_id: data.clienteId, parent_id: data.parentId, tipo: data.tipo, conteudo: data.conteudo as Json };
    const q = antigo
      ? context.supabase.from("disc_registros").update({ conteudo: row.conteudo }).eq("id", data.id).eq("owner_id", context.userId).eq("revisao", data["revisao"] ?? antigo.revisao)
      : context.supabase.from("disc_registros").insert(row);
    const { data: salvo, error } = await q.select("*").single();
    if (error || !salvo) throw new Error("Não foi possível salvar; recarregue caso outra edição esteja aberta.");
    return salvo;
  });
export const historicoDiscRegistro = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((i: unknown) => z.object({ id }).parse(i)).handler(async ({ data, context }) => {
  const { autorizarDisc, obterRegistroDisc } = await import("./disc-workspace.server");
  await autorizarDisc(context.supabase, context.userId); await obterRegistroDisc(context.supabase, context.userId, data.id);
  const { data: rows, error } = await context.supabase.from("disc_revisoes").select("revisao,conteudo,created_at").eq("registro_id", data.id).eq("owner_id", context.userId).order("revisao", { ascending: false });
  if (error) throw new Error("Não foi possível carregar as versões."); return rows ?? [];
});
export const excluirDiscRegistro = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((i: unknown) => z.object({ id }).parse(i)).handler(async ({ data, context }) => {
  const { autorizarDisc, obterRegistroDisc } = await import("./disc-workspace.server");
  await autorizarDisc(context.supabase, context.userId);
  const r = await obterRegistroDisc(context.supabase, context.userId, data.id);
  const { data: filhos } = await context.supabase.from("disc_registros").select("id").eq("parent_id", data.id).eq("owner_id", context.userId);
  if (filhos?.length) {
    const { error } = await context.supabase.from("disc_registros").delete().in("id", filhos.map(f => f.id)).eq("owner_id", context.userId);
    if (error) throw new Error("Não foi possível excluir os registros vinculados.");
  }
  const arquivo = (r.conteudo as Record<string, unknown>)["arquivo"];
  if (typeof arquivo === "string" && arquivo.startsWith(`${context.userId}/`)) {
    const { error } = await context.supabase.storage.from("disc-documentos").remove([arquivo]);
    if (error) throw new Error("Não foi possível excluir o arquivo privado.");
  }
  const { error } = await context.supabase.from("disc_registros").delete().eq("id", data.id).eq("owner_id", context.userId);
  if (error) throw new Error("Não foi possível excluir a avaliação."); return { ok: true };
});