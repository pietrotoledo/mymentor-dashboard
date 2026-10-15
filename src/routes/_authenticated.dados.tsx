import { createFileRoute } from "@tanstack/react-router";
import { useState, type ChangeEvent } from "react";
import { AppShell } from "@/components/AppShell";
import { Button } from "@/components/ui/button";
import { analisarBackup, obterCopiaLocal } from "@/lib/backup-audit";

export const Route = createFileRoute("/_authenticated/dados")({
  head: () => ({ meta: [
    { title: "Conferência dos dados — Crescimento de Verdade" },
    { name: "description", content: "Confira as cópias e o inventário dos dados da sua mentoria." },
    { property: "og:title", content: "Conferência dos dados — Crescimento de Verdade" },
    { property: "og:description", content: "Confira as cópias e o inventário dos dados da sua mentoria." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: Dados,
});
type Auditoria = ReturnType<typeof analisarBackup>;
const labels = { clientes: "Clientes", sessoes: "Sessões", leads: "Leads", disc: "Avaliações DISC", propostas: "Propostas", rascunhosDisc: "Rascunhos DISC" };

function Dados() {
  const [resultado, setResultado] = useState<Auditoria | null>(null);
  const [origem, setOrigem] = useState("");
  const [classificacao, setClassificacao] = useState("");
  const [erro, setErro] = useState("");
  const [lendo, setLendo] = useState(false);
  function analisar(text: string, fonte: string) {
    setResultado(null); setClassificacao(""); setErro(""); setOrigem(fonte);
    try { setResultado(analisarBackup(text)); }
    catch (error) { setErro(error instanceof Error ? error.message : "Não foi possível analisar a cópia."); }
  }
  function analisarLocal() {
    setResultado(null); setClassificacao(""); setErro("");
    try { analisar(obterCopiaLocal(), "Dados deste navegador"); }
    catch { setErro("Não foi possível ler os dados deste navegador."); }
  }
  async function selecionar(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setResultado(null); setClassificacao(""); setErro("");
    if (file.size > 10 * 1024 * 1024) { setErro("Selecione uma cópia com no máximo 10 MB."); return; }
    setLendo(true);
    try { analisar(await file.text(), file.name); }
    catch { setErro("Não foi possível ler o arquivo selecionado."); }
    finally { setLendo(false); }
  }
  function exportarRelatorio() {
    if (!resultado || !classificacao) return;
    const blob = new Blob([JSON.stringify({ conferidoEm: new Date().toISOString(), origem, classificacao, ...resultado, migracaoExecutada: false }, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url; a.download = "crescimento-inventario.json"; a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  return <AppShell title="Conferência dos dados" subtitle="Revise o inventário antes de levar os registros para o banco.">
    <div className="max-w-3xl space-y-6">
      <p className="text-sm text-muted-foreground">A análise acontece neste navegador e preserva os registros. A classificação entre reais e demonstração deve ser informada por quem conhece os dados.</p>
      <div className="flex flex-wrap items-end gap-4">
        <Button onClick={analisarLocal} disabled={lendo}>Conferir dados deste navegador</Button>
        <label className="text-sm">Ou selecionar cópia exportada<input className="mt-2 block max-w-full text-sm" type="file" accept=".json,application/json" onChange={selecionar} disabled={lendo} /></label>
      </div>
      {lendo && <p role="status">Lendo a cópia…</p>}
      {erro && <p role="alert" className="text-sm text-destructive">{erro}</p>}
      {resultado && <section className="space-y-5 rounded-lg border border-border bg-card p-5" aria-live="polite">
        <h2 className="font-semibold">Inventário: {origem}</h2>
        <p className="text-sm text-muted-foreground">Cópia de {new Date(resultado.exportadoEm).toLocaleString("pt-BR")}. Este relatório confere quantidades, IDs e vínculos; a validação completa para importação será feita na etapa de banco.</p>
        <dl className="grid grid-cols-2 gap-4 sm:grid-cols-3">{Object.entries(resultado.contagens).map(([key, count]) => <div key={key}><dt className="text-sm text-muted-foreground">{labels[key as keyof typeof labels]}</dt><dd className="mt-1 text-2xl font-semibold">{count}</dd></div>)}</dl>
        {resultado.avisos.length ? <ul className="list-disc space-y-2 pl-5 text-sm">{resultado.avisos.map(aviso => <li key={aviso}>{aviso}</li>)}</ul> : <p className="text-sm">Nenhum ID repetido ou vínculo ausente encontrado no inventário.</p>}
        <label className="block text-sm">Como você classifica esta cópia?<select value={classificacao} onChange={event => setClassificacao(event.target.value)} className="mt-2 block w-full rounded-md border border-input bg-background p-2"><option value="">Ainda não revisada</option><option value="reais">Dados reais</option><option value="demonstracao">Demonstração</option><option value="mistos">Mistura de dados reais e demonstração</option></select></label>
        <Button variant="outline" onClick={exportarRelatorio} disabled={!classificacao}>Exportar inventário revisado</Button>
        <p className="text-xs text-muted-foreground">Guarde também a cópia completa dos dados. O inventário contém contagens e sua classificação; nenhuma migração é executada nesta tela.</p>
      </section>}
    </div>
  </AppShell>;
}
