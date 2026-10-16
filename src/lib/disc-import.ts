// Leitura de arquivos exportados por outros sistemas (CSV ou JSON). Só copia valores; nunca calcula.
export interface DadosImportados {
  origem?: string | undefined; data?: string | undefined; predominante?: string | undefined; secundario?: string | undefined;
  natural: Partial<Record<"D" | "I" | "S" | "C", number>>;
  adaptado: Partial<Record<"D" | "I" | "S" | "C", number>>;
}

const FAT = ["D", "I", "S", "C"] as const;
const num = (v: unknown) => {
  const n = Number(String(v ?? "").replace("%", "").replace(",", ".").trim());
  return String(v ?? "").trim() !== "" && Number.isFinite(n) ? n : undefined;
};

function deObjeto(o: Record<string, unknown>): DadosImportados {
  const norm: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(o)) norm[k.toLowerCase().replace(/[\s.-]+/g, "_")] = v;
  const nat = (norm["natural"] ?? {}) as Record<string, unknown>;
  const adp = (norm["adaptado"] ?? norm["adapted"] ?? {}) as Record<string, unknown>;
  const r: DadosImportados = {
    origem: norm["origem"] ? String(norm["origem"]) : undefined,
    data: norm["data"] ? String(norm["data"]).slice(0, 10) : undefined,
    predominante: norm["predominante"] ? String(norm["predominante"]).toUpperCase() : undefined,
    secundario: norm["secundario"] ? String(norm["secundario"]).toUpperCase() : undefined,
    natural: {}, adaptado: {},
  };
  for (const f of FAT) {
    const n = num(nat[f] ?? nat[f.toLowerCase()]) ?? num(norm[`natural_${f.toLowerCase()}`]);
    const a = num(adp[f] ?? adp[f.toLowerCase()]) ?? num(norm[`adaptado_${f.toLowerCase()}`]);
    if (n !== undefined) r.natural[f] = n;
    if (a !== undefined) r.adaptado[f] = a;
  }
  return r;
}

export function lerArquivoSistema(texto: string, nome: string): DadosImportados {
  if (nome.toLowerCase().endsWith(".json")) {
    const j = JSON.parse(texto);
    return deObjeto(Array.isArray(j) ? j[0] : j.resultado ? { ...j, ...j.resultado } : j);
  }
  const linhas = texto.trim().split(/\r?\n/);
  const primeira = linhas[0] ?? "";
  const sep = primeira.includes(";") ? ";" : ",";
  const cab = primeira.split(sep).map((c) => c.trim());
  const val = (linhas[1] ?? "").split(sep);
  if (cab.length < 2 || !val.length) throw new Error("CSV sem dados.");
  return deObjeto(Object.fromEntries(cab.map((c, i) => [c, val[i]?.trim()])));
}
