import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { distancias, linha, type Perfil } from "@/lib/disc-motor";

const str = { type: "string" } as const;
const lista = { type: "array", items: { type: "string" } } as const;

const SCHEMA_LEITURA = {
  type: "object", additionalProperties: false,
  required: ["essencia","postura","grafico","desgaste","dia_a_dia","pressao","decisao","o_que_move","forcas","armadilhas","como_conduzir","onde_rende","cruzamento","proximos_passos"],
  properties: {
    essencia: str, postura: str, grafico: str, desgaste: str, dia_a_dia: str, pressao: str, decisao: str,
    o_que_move: lista, forcas: lista, armadilhas: lista, como_conduzir: str, onde_rende: str, cruzamento: str, proximos_passos: lista,
  },
};

const SCHEMA_DOSSIE = {
  type: "object", additionalProperties: false,
  required: ["titulo","resumo","funcionamento","onde_cresce","onde_trava","forcas","desafios","como_empreende","caminho_de_evolucao","distorcao","proposito"],
  properties: {
    titulo: { type: "string", description: "Título marcante que nomeia o padrão comportamental principal" },
    resumo: { type: "string", description: "Resumo executivo do perfil em 2 parágrafos" },
    funcionamento: { type: "string", description: "Motor interno, ritmo, comunicação, decisão, relação com pressão e com pessoas" },
    onde_cresce: { type: "string", description: "Contextos em que a pessoa se expande e entrega mais" },
    onde_trava: { type: "string", description: "Contextos em que perde energia, repete padrões de perda e sabota o próprio resultado" },
    forcas: { type: "array", items: str, description: "5 a 8 forças concretas, 1 ou 2 frases cada" },
    desafios: { type: "array", items: str, description: "5 a 8 desafios e pontos cegos concretos, 1 ou 2 frases cada" },
    como_empreende: { type: "string", description: "Como lidera, vende, contrata, delega, cobra, decide sobre dinheiro e escala, e em que ponto atrapalha o negócio" },
    caminho_de_evolucao: { type: "array", items: str, description: "5 a 8 ações práticas de evolução, uma por item" },
    distorcao: {
      type: "object", additionalProperties: false, required: ["ha_distorcao", "fatores", "analise"],
      properties: {
        ha_distorcao: { type: "boolean", description: "true apenas com distância de 20 ou mais em algum fator, ou fator principal diferente entre natural e adaptado" },
        fatores: { type: "array", items: str, description: "Exemplo: 'D: 78 → 41 (-37)'" },
        analise: { type: "string", description: "Com distorção: o que ela revela, o custo emocional, o risco de esgotamento e como corrigir. Sem distorção: por que natural e adaptado conversam bem e o que sustenta esse equilíbrio." },
      },
    },
    proposito: { type: "string", description: "Para que esse desenho comportamental serve, onde a pessoa é insubstituível e qual contribuição só ela entrega" },
  },
};

const SISTEMA_LEITURA = "Você é especialista em comportamento humano e no DISC de William Marston. Escreve em português do Brasil, com análises específicas e aplicáveis, sem avisos e sem frases genéricas. Quando pedirem JSON, devolve apenas JSON válido.";
const SISTEMA_DOSSIE = `Você é analista comportamental sênior, com domínio do DISC de Marston e linguagem de consultoria executiva.
Regras:
- Português do Brasil, texto denso, específico e aplicável. Nada de genérico, aviso ou espaço em branco para preencher.
- Interprete os números em vez de repeti-los.
- Essência (natural) é o jeito espontâneo; Postura (adaptado) é o comportamento assumido no ambiente; a distância entre os dois mostra esforço e desgaste.
- Distância por fator: até 10 é comum; de 11 a 19 é adaptação consciente; 20 ou mais é DISTORÇÃO COMPORTAMENTAL, com custo emocional alto.
- Arquétipos, eneagrama e instintos entram só como apoio, quando existirem. O centro do documento é o DISC.
- Campos de texto com pelo menos 3 parágrafos, salvo quando o campo pedir algo curto.`;

const SCHEMA_PLANO = {
  type: "object", additionalProperties: false,
  required: ["foco_central", "semanas_1_4", "semanas_5_8", "semanas_9_12", "rituais_semanais", "sinais_de_progresso", "riscos"],
  properties: {
    foco_central: { type: "string", description: "O comportamento ou estado atual que precisa mudar, em 1 parágrafo" },
    semanas_1_4: { type: "array", items: str, description: "4 a 6 ações concretas para as primeiras 4 semanas" },
    semanas_5_8: { type: "array", items: str, description: "4 a 6 ações concretas para as semanas 5 a 8" },
    semanas_9_12: { type: "array", items: str, description: "3 a 5 ações de consolidação para as semanas 9 a 12" },
    rituais_semanais: { type: "array", items: str, description: "3 a 5 práticas semanais fixas para sustentar a mudança" },
    sinais_de_progresso: { type: "array", items: str, description: "3 a 5 evidências observáveis de que o comportamento está mudando" },
    riscos: { type: "array", items: str, description: "2 a 4 situações em que o perfil tende a recair e como o mentor deve intervir" },
  },
};

interface Entrada {
  tipo: "leitura" | "dossie" | "plano";
  nome: string; empresa: string; objetivo: string; observacao: string;
  natural: Perfil; adaptado: Perfil;
}

const perfil = (p: unknown): Perfil => {
  const o = (p ?? {}) as Record<string, unknown>;
  const r = {} as Perfil;
  for (const f of ["D", "I", "S", "C"] as const) {
    const v = Number(o[f]);
    if (!Number.isFinite(v) || v < 0 || v > 100) throw new Error("Perfil inválido.");
    r[f] = v;
  }
  return r;
};
const txt = (v: unknown, max: number) => String(v ?? "").slice(0, max);

export const gerarTextoDisc = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((i: Entrada): Entrada => ({
    tipo: i?.tipo === "dossie" ? "dossie" : i?.tipo === "plano" ? "plano" : "leitura",
    nome: txt(i?.nome, 120), empresa: txt(i?.empresa, 120), objetivo: txt(i?.objetivo, 600), observacao: txt(i?.observacao, 4000),
    natural: perfil(i?.natural), adaptado: perfil(i?.adaptado),
  }))
  .handler(async ({ data, context }) => {
    const { data: role } = await context.supabase
      .from("user_roles").select("role").eq("user_id", context.userId).eq("role", "admin").maybeSingle();
    if (role?.role !== "admin") throw new Error("Apenas o mentor pode gerar textos.");
    const key = process.env["LOVABLE_API_KEY"];
    if (!key) throw new Error("IA não configurada.");

    const { natural, adaptado } = data;
    const usuario = data.tipo === "plano"
      ? `Quem: ${data.nome}${data.empresa ? `, da empresa ${data.empresa}` : ""}.
Objetivo na mentoria: ${data.objetivo || "—"}

Resultados DISC:
- Essência (natural, espontâneo): ${linha(natural)}
- Postura (adaptado ao ambiente de trabalho): ${linha(adaptado)}
- Distâncias por fator:
${distancias(natural, adaptado)}

Observação do consultor:
${data.observacao || "Sem observação registrada."}

Monte um plano de ação de 8 a 12 semanas para este mentorado mudar o comportamento ou estado atual que mais limita o resultado dele, com base no DISC. Devolva somente um JSON com as chaves: foco_central, semanas_1_4, semanas_5_8, semanas_9_12, rituais_semanais, sinais_de_progresso, riscos. Ações práticas, específicas e mensuráveis, adequadas ao perfil — nada genérico.`
      : data.tipo === "leitura"
      ? `Quem: ${data.nome}${data.empresa ? `, da empresa ${data.empresa}` : ""}.
Função: é sócio(a) ou dono(a).

Resultados DISC:
- Essência (natural, espontâneo): ${linha(natural)}
- Postura (adaptado ao ambiente de trabalho): ${linha(adaptado)}
- Distâncias por fator:
${distancias(natural, adaptado)}

Fatores: D = resultado e comando; I = relacionamento e persuasão; S = constância e harmonia; C = precisão e processo.
A Essência mostra o motor interno. A Postura mostra o esforço para atender o contexto. Quanto maior a distância, maior o desgaste.

Observação feita pelo consultor (trate como base e cruze com o DISC):
${data.observacao || "Sem observação registrada. Use apenas o teste."}

Devolva somente um JSON com as chaves: essencia (1 ou 2 frases sobre quem a pessoa é no espontâneo), postura (1 ou 2 frases sobre como ela se ajusta hoje), grafico (parágrafo lendo os dois gráficos juntos), desgaste (parágrafo sobre as distâncias, onde está o esforço e o nível de tensão), dia_a_dia (comunicação, ritmo e estilo), pressao (reação a cobrança, conflito e mudança), decisao (como decide e do que precisa para decidir bem), o_que_move (3 a 5 itens curtos), forcas (3 a 5 itens), armadilhas (3 a 5 itens), como_conduzir (liderar, delegar, cobrar e dar retorno a esse perfil), onde_rende (funções e ambientes em que rende mais), cruzamento (compara a observação do consultor com o DISC; sem observação, informe que a leitura vem só do teste), proximos_passos (3 a 5 recomendações práticas).`
      : `NOME: ${data.nome || "—"}
NEGÓCIO: ${data.empresa || "—"}
OBJETIVO: ${data.objetivo || "—"}
FATURAMENTO: —

--- DISC (base do documento) ---
Essência (natural): ${linha(natural)}
Postura (adaptado): ${linha(adaptado)}
Distâncias:
${distancias(natural, adaptado)}

--- APOIO (usar só o que existir) ---
Arquétipos: não respondido
Eneagrama: não respondido
Instintos: não respondido
${data.observacao ? `\nObservação do consultor: ${data.observacao}\n` : ""}
Escreva o Dossiê Comportamental completo, com a maior profundidade possível.`;

    const res = await fetch("https://ai.gateway.lovable.dev/v1/responses", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json", "X-Lovable-AIG-SDK": "fetch" },
      body: JSON.stringify({
        model: "openai/gpt-6-astra",
        stream: true,
        store: false,
        reasoning: { effort: data.tipo === "dossie" ? "medium" : "low" },
        instructions: data.tipo === "leitura" ? SISTEMA_LEITURA : SISTEMA_DOSSIE,
        text: { format: { type: "json_schema", name: data.tipo === "leitura" ? "leitura_perfil" : data.tipo === "plano" ? "plano_acao" : "entregar_dossie", strict: true, schema: data.tipo === "leitura" ? SCHEMA_LEITURA : data.tipo === "plano" ? SCHEMA_PLANO : SCHEMA_DOSSIE } },
        input: [{ role: "user", content: [{ type: "input_text", text: usuario }] }],
      }),
    });
    if (!res.ok || !res.body) {
      if (res.status === 402) throw new Error("Créditos de IA esgotados. Adicione créditos em Configurações → Planos.");
      if (res.status === 429) throw new Error("Muitas gerações seguidas. Aguarde um minuto.");
      if (res.status === 403) throw new Error("O uso de IA está bloqueado neste espaço de trabalho.");
      throw new Error("Não foi possível gerar o texto agora.");
    }
    const reader = res.body.getReader();
    const dec = new TextDecoder();
    let buf = "", texto = "", falhou = false;
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      buf += dec.decode(value, { stream: true });
      const partes = buf.split("\n");
      buf = partes.pop() ?? "";
      for (const l of partes) {
        if (!l.startsWith("data:")) continue;
        try {
          const ev = JSON.parse(l.slice(5).trim());
          if (ev.type === "response.output_text.delta") texto += ev.delta;
          if (ev.type === "response.failed" || ev.type === "error" || ev.type === "response.refusal.delta") falhou = true;
        } catch { /* quadro parcial */ }
      }
    }
    if (falhou || !texto) throw new Error("A IA não conseguiu gerar este texto.");
    try { JSON.parse(texto); } catch { throw new Error("A IA devolveu um texto incompleto. Tente de novo."); }
    return { json: texto };
  });
