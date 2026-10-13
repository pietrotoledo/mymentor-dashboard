import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { FATORES_DISC, type AnaliseDisc, type FatorDisc, type PontuacaoDisc } from "@/lib/disc";

export function ManualDisc({ clienteId, onSave }: { clienteId: string; onSave: (analise: AnaliseDisc) => void }) {
  const [erro, setErro] = useState("");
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
      form.reset();
      toast.success("Resultado registrado no histórico do cliente.");
    } catch { setErro("Não foi possível salvar no navegador. Verifique o espaço disponível e tente novamente."); }
  }
  return <details className="mt-6 rounded-lg border border-border bg-card p-5">
    <summary className="cursor-pointer font-semibold">Registrar resultado DISC de um laudo existente</summary>
    <p className="mt-3 text-sm text-muted-foreground">Transcreva os valores e a classificação do laudo original. Os registros desta versão ficam neste navegador.</p>
    <form onSubmit={salvar} className="mt-5 space-y-5">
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
  </details>;
}
