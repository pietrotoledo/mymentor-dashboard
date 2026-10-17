import { createServerFn } from "@tanstack/react-start";
import { setResponseHeader } from "@tanstack/react-start/server";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { z } from "zod";
import { linkPlanoValido, VALIDADE_PLANO_DIAS } from "./disc-plano-share";

const clienteSchema = z.object({ clienteId: z.string().min(1).max(80) });
export const aprovarCompartilhamentoPlano = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .inputValidator((i: unknown) => z.object({ planoId: z.string().uuid(), clienteId: z.string().min(1).max(80), nome: z.string().trim().min(1).max(160), email: z.string().trim().email().max(254), confirmado: z.literal(true) }).parse(i))
  .handler(async ({ data, context }) => {
    const { autorizarDisc } = await import("./disc-workspace.server");
    await autorizarDisc(context.supabase, context.userId);
    const { data: plano, error } = await context.supabase.from("disc_planos").select("id,plano").eq("id", data.planoId).eq("owner_id", context.userId).eq("cliente_id", data.clienteId).single();
    if (error || !plano) throw new Error("Plano indisponível para este cliente.");
    const { error: aprovado } = await context.supabase.from("disc_planos").update({ aprovado_em: new Date().toISOString() }).eq("id", plano.id).eq("owner_id", context.userId);
    if (aprovado) throw new Error("Não foi possível aprovar o plano.");
    const { data: anterior } = await context.supabase.from("disc_plano_acessos").select("*").eq("owner_id", context.userId).eq("cliente_id", data.clienteId).maybeSingle();
    const manter = anterior && anterior.destinatario === data.email.toLowerCase() && linkPlanoValido(anterior);
    const token = manter ? anterior.token : Array.from(crypto.getRandomValues(new Uint8Array(32)), b => b.toString(16).padStart(2, "0")).join("");
    const expires_at = manter ? anterior.expires_at : new Date(Date.now() + VALIDADE_PLANO_DIAS * 86400000).toISOString();
    const { error: acesso } = await context.supabase.from("disc_plano_acessos").upsert({ owner_id: context.userId, cliente_id: data.clienteId, nome: data.nome, destinatario: data.email.toLowerCase(), token, expires_at, revoked: false }, { onConflict: "owner_id,cliente_id" });
    if (acesso) throw new Error("Plano aprovado; não foi possível preparar o acesso. Tente novamente.");
    return { ok: true };
  });

export const consultarCompartilhamentoPlano = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((i: unknown) => clienteSchema.parse(i))
  .handler(async ({ data, context }) => {
    const { autorizarDisc } = await import("./disc-workspace.server"); await autorizarDisc(context.supabase, context.userId);
    const { data: link, error } = await context.supabase.from("disc_plano_acessos").select("destinatario,expires_at,revoked").eq("owner_id", context.userId).eq("cliente_id", data.clienteId).maybeSingle();
    if (error) throw new Error("Não foi possível consultar o acesso.");
    return { acesso: link };
  });

export const revogarCompartilhamentoPlano = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((i: unknown) => clienteSchema.parse(i))
  .handler(async ({ data, context }) => {
    const { autorizarDisc } = await import("./disc-workspace.server"); await autorizarDisc(context.supabase, context.userId);
    const { error } = await context.supabase.from("disc_plano_acessos").update({ revoked: true }).eq("owner_id", context.userId).eq("cliente_id", data.clienteId);
    if (error) throw new Error("Não foi possível revogar o acesso."); return { ok: true };
  });

export const enviarPlanoDiscEmail = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((i: unknown) => clienteSchema.parse(i))
  .handler(async ({ data, context }) => {
    const { autorizarDisc } = await import("./disc-workspace.server"); await autorizarDisc(context.supabase, context.userId);
    const { data: link } = await context.supabase.from("disc_plano_acessos").select("*").eq("owner_id", context.userId).eq("cliente_id", data.clienteId).single();
    if (!link || !linkPlanoValido(link)) throw new Error("Confirme o plano e o destinatário para liberar um novo acesso.");
    const { data: plano } = await context.supabase.from("disc_planos").select("id,versao").eq("owner_id", context.userId).eq("cliente_id", data.clienteId).not("aprovado_em", "is", null).order("versao", { ascending: false }).limit(1).maybeSingle();
    if (!plano) throw new Error("Revise e aprove um plano antes de enviar.");
    const { sendTemplateEmail } = await import("./email-templates/send-email");
    const { EmailAPIError } = await import("@lovable.dev/email-js");
    try {
      const result = await sendTemplateEmail("plano-disc", link.destinatario, { templateData: { nome: link.nome.split(" ")[0], link: `https://www.crescimentodeverdade.com.br/plano-disc/${link.token}`, validade: new Date(link.expires_at).toLocaleDateString("pt-BR", { timeZone: "America/Sao_Paulo" }) }, idempotencyKey: `plano-disc-${link.id}-${plano.id}-${link.token}` });
      return result.sent ? { status: "enviado" as const } : { status: "suprimido" as const };
    } catch (e) {
      if (e instanceof EmailAPIError) {
        if (e.code === "domain_not_verified") return { status: "dominio_pendente" as const };
        if (e.code === "emails_disabled") return { status: "desativado" as const };
        if (e.status === 429) return { status: "limite" as const, aguardar: e.retryAfterSeconds ?? 60 };
      }
      throw new Error("O e-mail não pôde ser enviado. Tente novamente mais tarde.");
    }
  });

export const consultarPlanoDiscPublico = createServerFn({ method: "POST" }).inputValidator((i: unknown) => z.object({ token: z.string().regex(/^[a-f0-9]{64}$/) }).parse(i))
  .handler(async ({ data }) => {
    setResponseHeader("Cache-Control", "no-store");
    setResponseHeader("Referrer-Policy", "no-referrer");
    const { supabaseAdmin: db } = await import("@/integrations/supabase/client.server");
    const { data: link } = await db.from("disc_plano_acessos").select("owner_id,cliente_id,nome,expires_at,revoked").eq("token", data.token).maybeSingle();
    if (!link || !linkPlanoValido(link)) return { disponivel: false as const };
    const { data: plano } = await db.from("disc_planos").select("plano,versao,aprovado_em").eq("owner_id", link.owner_id).eq("cliente_id", link.cliente_id).not("aprovado_em", "is", null).order("versao", { ascending: false }).limit(1).maybeSingle();
    if (!plano) return { disponivel: false as const };
    return { disponivel: true as const, nome: link.nome.split(" ")[0], plano: plano.plano, versao: plano.versao, aprovadoEm: plano.aprovado_em };
  });