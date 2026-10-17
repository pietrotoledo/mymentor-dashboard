import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import type { Json } from "@/integrations/supabase/types";

const txt = (v: unknown, max: number) => String(v ?? "").slice(0, max);

interface SalvarPlano {
  clienteId: string;
  analiseId: string;
  plano: Record<string, unknown>;
}

export const salvarPlanoDisc = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((i: SalvarPlano): SalvarPlano => ({
    clienteId: txt(i?.clienteId, 80),
    analiseId: txt(i?.analiseId, 80),
    plano: (i?.plano ?? {}) as Record<string, unknown>,
  }))
  .handler(async ({ data, context }) => {
    if (!data.clienteId) throw new Error("Cliente não informado.");
    const { data: role } = await context.supabase
      .from("user_roles").select("role").eq("user_id", context.userId).eq("role", "admin").maybeSingle();
    if (role?.role !== "admin") throw new Error("Apenas o mentor pode salvar planos.");

    const { count } = await context.supabase
      .from("disc_planos").select("id", { count: "exact", head: true })
      .eq("cliente_id", data.clienteId).eq("owner_id", context.userId);
    const versao = (count ?? 0) + 1;

    const { error } = await context.supabase.from("disc_planos").insert({
      owner_id: context.userId,
      cliente_id: data.clienteId,
      analise_id: data.analiseId || null,
      versao,
      plano: data.plano as unknown as Json,
    });
    if (error) throw new Error("Não foi possível salvar o plano na nuvem.");
    return { versao };
  });

export const listarPlanosDisc = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((i: { clienteId: string }) => ({ clienteId: txt(i?.clienteId, 80) }))
  .handler(async ({ data, context }) => {
    const { data: role } = await context.supabase
      .from("user_roles").select("role").eq("user_id", context.userId).eq("role", "admin").maybeSingle();
    if (role?.role !== "admin") throw new Error("Apenas o mentor pode ver os planos.");
    const { data: rows, error } = await context.supabase
      .from("disc_planos")
      .select("id, cliente_id, analise_id, versao, plano, created_at, aprovado_em")
      .eq("cliente_id", data.clienteId)
      .eq("owner_id", context.userId)
      .order("versao", { ascending: false });
    if (error) throw new Error("Não foi possível carregar os planos.");
    return { planos: rows ?? [] };
  });
