import { useRef, useState, type FormEvent, type ChangeEvent } from "react";
import { useServerFn } from "@tanstack/react-start";
import { FileUp, Loader2 } from "lucide-react";
import { extrairLaudoDisc } from "@/lib/disc-import.functions";
import { lerArquivoSistema, type DadosImportados } from "@/lib/disc-import";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { FATORES_DISC, type AnaliseDisc, type FatorDisc, type PontuacaoDisc } from "@/lib/disc";

export function ManualDisc({ clienteId, onSave }: { clienteId: string; onSave: (analise: AnaliseDisc) => void }) {
  const [erro, setErro] = useState("");
  const [lendo, setLendo] = useState(false);
  const [aviso, setAviso] = useState("");
  const formRef = useRef<HTMLFormElement>(null);
  const detailsRef = useRef<HTMLDetailsElement>(null);
  const extrair = useServerFn(extrairLaudoDisc);

  function preencher(d: DadosImportados) {
    const f = formRef.current; if (!f) return;
    const set = (n: string, v: unknown) => { const el = f.elements.namedItem(n) as HTMLInputElement | null; if (el && v !== undefined && v !== null && v !== "") el.value = String(v); };
    set("origem", d.origem); set("data", d.data && /^\d{4}-\d{2}-\d{2}$/.test(d.data) ? d.data : undefined);
    for (const k of ["D", "I", "S", "C"] as const) { set(`natural-${k}`, d.natural[k]); set(`adaptado-${k}`, d.adaptado[k]); }
    if (d.predominante && "DISC".includes(d.predominante)) set("predominante", d.predominante);
    if (d.secundario && "DISC".includes(d.secundario)) set("secundario", d.secundario);
    if (detailsRef.current) detailsRef.current.open = true;
  }

  async function importar(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]; event.target.value = "";
    if (!file) return;
    setErro(""); setAviso("");
    if (file.size > 10 * 1024 * 1024) { setErro("Arquivo maior que 10 MB."); return; }
    setLendo(true); if (detailsRef.current) detailsRef.current.open = true;
    try {
      if (file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf")) {
        const bytes = new Uint8Array(await file.arrayBuffer());
        let bin = ""; for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
        const r = await extrair({ data: { nome: file.name, base64: btoa(bin) } });
        if (!r.encontrado) { setErro("Não encontrei resultados DISC neste PDF. Preencha manualmente."); return; }
        const limpa = (p: Record<string, number | null>) => Object.fromEntries(Object.entries(p).filter(([, v]) => v !== null)) as DadosImportados["natural"];
        preencher({ ...r, origem: r.origem || file.name, natural: limpa(r.natural), adaptado: limpa(r.adaptado) });
        setAviso(`Valores lidos do PDF. Confira cada número com o laudo antes de salvar.${r.observacao ? " " + r.observacao : ""}`);
      } else {
        preencher(lerArquivoSistema(await file.text(), file.name));
        setAviso("Dados do arquivo carregados. Confira antes de salvar.");
      }
    } catch (e) { setErro(e instanceof Error ? e.message : "Não foi possível importar o arquivo."); }
    finally { setLendo(false); }
  }
  function salvar(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErro("");
    if (!clienteId) { setErro("Selecione o cliente antes de registrar o resultado."); return; }
    const form = event.currentTarget;
    const data = new FormData(form);
    const origem = String(data.get("origem") ?? "").trim();
    const date = String(data.get("data") ?? "");
    if (!origem || !date || !Number.isFinite(Date.parse(date))) { setErro("Informe a origem do laudo e a data de realização."); return; }
    const natural = {} as PontuacaoDisc;
    const adaptado = {} as PontuacaoDisc;
    for (const { id } of FATORES_DISC) {
      for (const [perfil, pontos] of [["natural", natural], ["adaptado", adaptado]] as const) {
        const raw = String(data.get(`${perfil}-${id}`) ?? "");
        const valor = Number(raw);
        if (!raw.trim() || !Number.isFinite(valor) || valor < 0 || valor > 100) { setErro("Preencha os oito valores do laudo, entre 0 e 100."); return; }
        pontos[id] = valor;
      }
    }
    // A ordem declarada no laudo é preservada, inclusive nos empates.
    const predominante = String(data.get("predominante")) as FatorDisc;
    const secundario = String(data.get("secundario")) as FatorDisc;
    const validos = FATORES_DISC.map(item => item.id);
    if (!validos.includes(predominante) || !validos.includes(secundario) || predominante === secundario) { setErro("Informe dois fatores diferentes, conforme o laudo original."); return; }
    try {
      onSave({ id: crypto.randomUUID(), clienteId, data: `${date}T12:00:00-03:00`, origem, respostas: [], leituraConsultor: "", resultado: {
        natural, adaptado, predominante, secundario,
        diferencas: { D: Math.abs(natural.D - adaptado.D), I: Math.abs(natural.I - adaptado.I), S: Math.abs(natural.S - adaptado.S), C: Math.abs(natural.C - adaptado.C) },
      } });
      form.reset(); setAviso("");
      toast.success("Resultado registrado no histórico do cliente.");
    } catch { setErro("Não foi possível salvar no navegador. Verifique o espaço disponível e tente novamente."); }
  }
  return <>    <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-lg border border-primary/40 bg-primary/5 p-5">
        <div><p className="font-display text-lg font-semibold">Enviar teste DISC feito em outro local</p>
        <p className="mt-1 text-xs text-muted-foreground">PDF do laudo, ou arquivo CSV/JSON exportado de outro sistema. Os campos são preenchidos para você conferir e salvar.</p></div>
        <label className={`mt-3 inline-flex h-11 cursor-pointer items-center gap-2 rounded-md bg-primary px-5 text-sm font-semibold text-primary-foreground hover:bg-primary/90 ${lendo || !clienteId ? "pointer-events-none opacity-60" : ""}`}>
          {lendo ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileUp className="h-4 w-4" />}
          {lendo ? "Lendo laudo…" : "Enviar laudo (PDF ou sistema)"}
          <input type="file" accept=".pdf,.csv,.json,application/pdf" className="sr-only" onChange={importar} disabled={lendo || !clienteId} />
        </label>
        <div className="w-full">{!clienteId && <p className="mt-2 text-xs text-muted-foreground">Selecione o cliente primeiro.</p>}
        {aviso && <p className="mt-2 text-xs text-primary">{aviso}</p>}</div>
      </div>
  <details ref={detailsRef} className="mt-6 rounded-lg border border-border bg-card p-5">
    <summary className="cursor-pointer font-semibold">Registrar ou importar resultado DISC (PDF ou outro sistema)</summary>
    <p className="mt-3 text-sm text-muted-foreground">Transcreva os valores e a classificação do laudo original. Os registros desta versão ficam neste navegador.</p>
    <form ref={formRef} onSubmit={salvar} className="mt-5 space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="text-sm">Origem ou referência do laudo<input name="origem" required maxLength={200} className="mt-1 w-full rounded-md border border-input bg-background p-2" placeholder="Fornecedor e identificação da avaliação" /></label>
        <label className="text-sm">Data de realização<input name="data" type="date" required className="mt-1 w-full rounded-md border border-input bg-background p-2" /></label>
      </div>
      {(["natural", "adaptado"] as const).map(perfil => <fieldset key={perfil}>
        <legend className="mb-2 text-sm font-semibold">Perfil {perfil === "natural" ? "Natural" : "Adaptado"}</legend>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">{FATORES_DISC.map(fator => <label key={fator.id} className="text-sm">{fator.id} · {fator.nome}<input name={`${perfil}-${fator.id}`} type="number" min={0} max={100} step="any" required className="mt-1 w-full rounded-md border border-input bg-background p-2" /></label>)}</div>
      </fieldset>)}
      <div className="grid gap-4 sm:grid-cols-2">{[["predominante", "Fator predominante"], ["secundario", "Fator secundário"]].map(([name, title]) => <label key={name} className="text-sm">{title}<select name={name} required defaultValue="" className="mt-1 w-full rounded-md border border-input bg-background p-2"><option value="" disabled>Conforme o laudo</option>{FATORES_DISC.map(fator => <option key={fator.id} value={fator.id}>{fator.id} · {fator.nome}</option>)}</select></label>)}</div>
      {erro && <p role="alert" className="text-sm text-destructive">{erro}</p>}
      <Button type="submit" disabled={!clienteId}>Salvar resultado</Button>
    </form>
  </details></>;
}
