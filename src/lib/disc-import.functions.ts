import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export interface LaudoExtraido {
  encontrado: boolean;
  origem: string;
  data: string;
  natural: { D: number | null; I: number | null; S: number | null; C: number | null };
  adaptado: { D: number | null; I: number | null; S: number | null; C: number | null };
  predominante: string;
  secundario: string;
  observacao: string;
}

const pontos = {
  type: "object",
  additionalProperties: false,
  required: ["D", "I", "S", "C"],
  properties: Object.fromEntries(["D", "I", "S", "C"].map((k) => [k, { type: ["number", "null"] }])),
};

const schema = {
  type: "object",
  additionalProperties: false,
  required: ["encontrado", "origem", "data", "natural", "adaptado", "predominante", "secundario", "observacao"],
  properties: {
    encontrado: { type: "boolean" },
    origem: { type: "string" },
    data: { type: "string", description: "AAAA-MM-DD ou vazio" },
    natural: pontos,
    adaptado: pontos,
    predominante: { type: "string", enum: ["D", "I", "S", "C", ""] },
    secundario: { type: "string", enum: ["D", "I", "S", "C", ""] },
    observacao: { type: "string" },
  },
};

export const extrairLaudoDisc = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { nome: string; base64: string }) => {
    if (!input?.base64 || input.base64.length > 14_000_000) throw new Error("PDF inválido ou maior que 10 MB.");
    return { nome: String(input.nome || "laudo.pdf").slice(0, 120), base64: input.base64 };
  })
  .handler(async ({ data, context }) => {
    const { data: role } = await context.supabase
      .from("user_roles").select("role").eq("user_id", context.userId).eq("role", "admin").maybeSingle();
    if (role?.role !== "admin") throw new Error("Apenas o mentor pode importar laudos.");
    const key = process.env["LOVABLE_API_KEY"];
    if (!key) throw new Error("Leitura de PDF não configurada.");

    const res = await fetch("https://ai.gateway.lovable.dev/v1/responses", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json", "X-Lovable-AIG-SDK": "fetch" },
      body: JSON.stringify({
        model: "openai/gpt-6-astra",
        stream: true,
        store: false,
        reasoning: { effort: "low" },
        text: { format: { type: "json_schema", name: "laudo_disc", strict: true, schema } },
        instructions:
          "Você transcreve laudos DISC. Copie EXATAMENTE os percentuais impressos no laudo para os perfis Natural e Adaptado (0 a 100). Nunca calcule, estime, arredonde ou invente valores: se algum não estiver legível ou ausente, use null. Predominante/secundário somente se o laudo declarar ou se forem óbvios pelos valores Natural impressos; senão vazio. 'origem' = fornecedor/nome do relatório. 'observacao' = avisos curtos para o mentor conferir.",
        input: [{
          role: "user",
          content: [
            { type: "input_text", text: "Transcreva os resultados deste laudo DISC." },
            { type: "input_file", filename: data.nome, file_data: `data:application/pdf;base64,${data.base64}` },
          ],
        }],
      }),
    });
    if (!res.ok || !res.body) {
      if (res.status === 402) throw new Error("Créditos de IA esgotados. Adicione créditos para ler PDFs.");
      if (res.status === 429) throw new Error("Muitas leituras seguidas. Aguarde um minuto e tente de novo.");
      throw new Error("Não foi possível ler o PDF agora.");
    }
    const reader = res.body.getReader();
    const dec = new TextDecoder();
    let buf = "", texto = "";
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      buf += dec.decode(value, { stream: true });
      const linhas = buf.split("\n");
      buf = linhas.pop() ?? "";
      for (const l of linhas) {
        if (!l.startsWith("data:")) continue;
        try {
          const ev = JSON.parse(l.slice(5).trim());
          if (ev.type === "response.output_text.delta") texto += ev.delta;
          if (ev.type === "response.failed" || ev.type === "error") throw new Error("falha");
        } catch (e) { if ((e as Error).message === "falha") throw new Error("A leitura do PDF falhou."); }
      }
    }
    try { return JSON.parse(texto) as LaudoExtraido; }
    catch { throw new Error("O PDF não pôde ser interpretado como laudo DISC."); }
  });
