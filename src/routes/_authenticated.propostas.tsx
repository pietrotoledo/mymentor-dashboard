import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { AppShell } from "@/components/AppShell";
import { Button } from "@/components/ui/button";
import { useMentoria } from "@/lib/mentoria-store";

export const Route = createFileRoute("/_authenticated/propostas")({
  head: () => ({ meta: [
    { title: "Propostas — Crescimento de Verdade" },
    { name: "description", content: "Organize propostas e termos comerciais da mentoria." },
    { property: "og:title", content: "Propostas — Crescimento de Verdade" },
    { property: "og:description", content: "Organize propostas e termos comerciais da mentoria." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: Propostas,
});
interface Proposta { id: string; clienteId: string; escopo: string; encontros: number; frequencia: string; valor: number; pagamento: string; criadaEm: string }
const KEY = "crescimento-propostas-v1";

function Propostas() {
  const { clientes } = useMentoria();
  const [propostas, setPropostas] = useState<Proposta[]>([]);
  const [erro, setErro] = useState("");
  const [disponivel, setDisponivel] = useState(false);
  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const parsed: unknown = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.every(item => item && typeof item.id === "string" && typeof item.clienteId === "string" && typeof item.valor === "number" && Number.isFinite(item.valor))) setPropostas(parsed);
        else { setErro("O arquivo local de propostas não pôde ser lido. Exporte os dados antes de continuar."); return; }
      }
      setDisponivel(true);
    } catch { setErro("Não foi possível ler as propostas salvas neste navegador."); }
  }, []);

  function salvar(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!disponivel) return;
    const form = event.currentTarget;
    const data = new FormData(form);
    const clienteId = String(data.get("clienteId") ?? "");
    const valor = Number(data.get("valor"));
    const encontros = Number(data.get("encontros"));
    if (!clientes.some(c => c.id === clienteId) || !Number.isFinite(valor) || valor <= 0 || !Number.isInteger(encontros) || encontros < 1) { setErro("Selecione um cliente e informe valor e quantidade de encontros válidos."); return; }
    const nova: Proposta = { id: crypto.randomUUID(), clienteId, valor, encontros, escopo: String(data.get("escopo") ?? "").trim(), frequencia: String(data.get("frequencia") ?? "").trim(), pagamento: String(data.get("pagamento") ?? "").trim(), criadaEm: new Date().toISOString() };
    if (!nova.escopo || !nova.frequencia || !nova.pagamento) { setErro("Preencha o escopo, a frequência e a condição de pagamento."); return; }
    try {
      const proxima = [nova, ...propostas];
      localStorage.setItem(KEY, JSON.stringify(proxima));
      setPropostas(proxima);
      setErro("");
      form.reset();
    } catch { setErro("Não foi possível salvar. Verifique o espaço disponível no navegador."); }
  }
  const campo = "mt-1 w-full rounded-md border border-input bg-background p-2";
  return <AppShell title="Propostas" subtitle="Organize os termos comerciais antes de preparar o contrato.">
    <p className="mb-5 text-sm text-muted-foreground">Rascunhos salvos neste navegador. Assinatura de contrato e cobrança serão integradas após a definição dos fornecedores.</p>
    <form onSubmit={salvar} className="space-y-4 rounded-lg border border-border bg-card p-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="text-sm">Cliente<select name="clienteId" required defaultValue="" className={campo}><option value="" disabled>Selecione</option>{clientes.map(c => <option key={c.id} value={c.id}>{c.nome}</option>)}</select></label>
        <label className="text-sm">Valor total (R$)<input name="valor" type="number" required min="0.01" step="0.01" className={campo} /></label>
        <label className="text-sm">Quantidade de encontros<input name="encontros" type="number" required min={1} max={100} step={1} className={campo} /></label>
        <label className="text-sm">Frequência acordada<input name="frequencia" required maxLength={200} className={campo} placeholder="Definir com o cliente" /></label>
        <label className="text-sm sm:col-span-2">Condição de pagamento<input name="pagamento" required maxLength={300} className={campo} placeholder="Meio, parcelas e vencimentos a combinar" /></label>
      </div>
      <label className="block text-sm">Escopo e entregas<textarea name="escopo" required maxLength={4000} rows={4} className={campo} /></label>
      {erro && <p role="alert" className="text-sm text-destructive">{erro}</p>}
      <Button type="submit" disabled={!disponivel}>Salvar rascunho de proposta</Button>
    </form>
    <div className="mt-7 space-y-4" aria-live="polite">
      {propostas.length === 0 && <p className="text-sm text-muted-foreground">Crie a primeira proposta selecionando um cliente acima.</p>}
      {propostas.map(p => <article key={p.id} className="rounded-lg border border-border bg-card p-5">
        <div className="flex flex-wrap justify-between gap-2"><h2 className="font-semibold">{clientes.find(c => c.id === p.clienteId)?.nome ?? "Cliente não disponível"}</h2><strong>{p.valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}</strong></div>
        <p className="mt-1 text-sm text-muted-foreground">Rascunho · {p.encontros} encontros · {p.frequencia}</p>
        <p className="mt-4 whitespace-pre-wrap text-sm">{p.escopo}</p><p className="mt-3 text-sm">Pagamento: {p.pagamento}</p>
      </article>)}
    </div>
  </AppShell>;
}
