import { z } from "zod";

export const BACKUP_KEYS = ["mentoria-store-v2", "mentoria-disc-v1", "mentoria-disc-draft-v1", "crescimento-propostas-v1"] as const;
const id = z.string().refine(value => value.trim().length > 0);
const record = z.object({ id }).passthrough();
const linked = z.object({ id, clienteId: id }).passthrough();
const store = z.object({ clientes: z.array(record), sessoes: z.array(linked), leads: z.array(record) }).passthrough();
const envelope = z.object({
  versao: z.literal(1),
  exportadoEm: z.string().refine(value => Number.isFinite(Date.parse(value))),
  avisos: z.array(z.string()).optional(),
  registros: z.object({
    "mentoria-store-v2": z.string().nullable(),
    "mentoria-disc-v1": z.string().nullable(),
    "mentoria-disc-draft-v1": z.string().nullable(),
    "crescimento-propostas-v1": z.string().nullable(),
  }).strict(),
}).strict();

export function analisarBackup(text: string) {
  if (new TextEncoder().encode(text).byteLength > 10 * 1024 * 1024) throw new Error("A cópia deve ter no máximo 10 MB.");
  let parsed;
  try { parsed = envelope.parse(JSON.parse(text)); }
  catch { throw new Error("Arquivo inválido. Selecione a cópia JSON exportada pelo sistema, na versão 1."); }
  function read<T>(raw: string | null, schema: z.ZodType<T>, fallback: T, label: string): T {
    if (raw === null) return fallback;
    try { return schema.parse(JSON.parse(raw)); }
    catch { throw new Error(`Não foi possível conferir ${label}: o conteúdo não corresponde ao formato esperado. A cópia foi preservada.`); }
  }
  const data = read(parsed.registros["mentoria-store-v2"], store, { clientes: [], sessoes: [], leads: [] }, "clientes, sessões e leads");
  const disc = read(parsed.registros["mentoria-disc-v1"], z.array(linked), [], "avaliações DISC");
  const propostas = read(parsed.registros["crescimento-propostas-v1"], z.array(linked), [], "propostas");
  const draft = read(parsed.registros["mentoria-disc-draft-v1"], z.object({ clienteId: z.string() }).passthrough().nullable(), null, "rascunho DISC");
  const avisos: string[] = [...(parsed.avisos ?? [])];
  const ids = new Set(data.clientes.map(item => item.id));
  for (const [label, items] of [["clientes", data.clientes], ["sessões", data.sessoes], ["leads", data.leads], ["avaliações DISC", disc], ["propostas", propostas]] as const) {
    if (new Set(items.map(item => item.id)).size !== items.length) avisos.push(`Há IDs repetidos em ${label}. Revise antes da migração.`);
  }
  for (const [label, items] of [["sessões", data.sessoes], ["avaliações DISC", disc], ["propostas", propostas]] as const) {
    const total = items.filter(item => !ids.has(item.clienteId)).length;
    if (total) avisos.push(`${total} registro(s) de ${label} sem cliente correspondente nesta cópia.`);
  }
  if (draft?.clienteId && !ids.has(draft.clienteId)) avisos.push("O rascunho DISC não tem cliente correspondente nesta cópia.");
  return {
    versao: parsed.versao, exportadoEm: parsed.exportadoEm,
    contagens: { clientes: data.clientes.length, sessoes: data.sessoes.length, leads: data.leads.length, disc: disc.length, propostas: propostas.length, rascunhosDisc: draft ? 1 : 0 },
    avisos,
  };
}

export function obterCopiaLocal(gestaoAtual?: { clientes: unknown[]; sessoes: unknown[]; leads: unknown[] }) {
  const avisos: string[] = [];
  const registros = Object.fromEntries(BACKUP_KEYS.map(key => {
    if (key === "mentoria-store-v2" && gestaoAtual) return [key, JSON.stringify(gestaoAtual)];
    try { return [key, localStorage.getItem(key)]; }
    catch {
      if (!gestaoAtual) throw new Error("Não foi possível acessar os dados salvos neste navegador.");
      avisos.push(`Não foi possível recuperar ${key}. Esta cópia contém a gestão da sessão, mas pode estar incompleta.`);
      return [key, null];
    }
  }));
  if (gestaoAtual) avisos.unshift("Clientes, sessões e leads foram recuperados do estado atual da sessão; a cópia salva original não foi alterada.");
  return JSON.stringify({ versao: 1, exportadoEm: new Date().toISOString(), registros, ...(avisos.length ? { avisos } : {}) });
}
