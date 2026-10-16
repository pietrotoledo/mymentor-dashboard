import { createServerFn } from "@tanstack/react-start";
import { calcularPerfis, validarRespostas } from "@/lib/disc-motor";

// Funções públicas: o próprio token (64 hex, aleatório) é a credencial do cliente.
const validarToken = (t: unknown) => {
  if (typeof t !== "string" || !/^[a-f0-9]{64}$/.test(t)) throw new Error("Link inválido.");
  return t;
};

export const obterConviteDisc = createServerFn({ method: "POST" })
  .inputValidator((input: { token: string }) => ({ token: validarToken(input?.token) }))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: c } = await supabaseAdmin
      .from("disc_convites").select("cliente_nome, status").eq("token", data.token).maybeSingle();
    if (!c) return { encontrado: false as const };
    return { encontrado: true as const, nome: c.cliente_nome.split(" ")[0] ?? "", respondido: c.status === "respondido" };
  });

export const enviarRespostasDisc = createServerFn({ method: "POST" })
  .inputValidator((input: { token: string; respostas: unknown }) => ({
    token: validarToken(input?.token),
    respostas: validarRespostas(input?.respostas),
  }))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { natural, adaptado } = calcularPerfis(data.respostas);
    const { data: linhas, error } = await supabaseAdmin
      .from("disc_convites")
      .update({ status: "respondido", respostas: JSON.parse(JSON.stringify(data.respostas)), perfil_natural: { ...natural }, perfil_adaptado: { ...adaptado }, respondido_em: new Date().toISOString() })
      .eq("token", data.token).eq("status", "pendente").select("id");
    if (error) throw new Error("Não foi possível enviar suas respostas. Tente novamente.");
    if (!linhas?.length) throw new Error("Este teste já foi respondido ou o link não existe.");
    return { natural, adaptado };
  });
