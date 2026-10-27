import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useMemo, useState } from "react";
import { BrainCircuit, ClipboardList, FileChartColumn, History, Loader2, Save, ShieldCheck, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { AppShell } from "@/components/AppShell";
import { ManualDisc } from "@/components/ManualDisc";
import { DiscQuestionario } from "@/components/DiscQuestionario";
import { DiscGraficos } from "@/components/DiscGraficos";
import { DiscConvites } from "@/components/DiscConvites";
import { DiscPlanoCompartilhar } from "@/components/DiscPlanoCompartilhar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import {
  FATORES_DISC, calcularDisc, classificarDiferenca, lerAnalisesDisc, salvarAnalisesDisc, temDistorcao,
  type AnaliseDisc,
} from "@/lib/disc";
import { gerarTextoDisc } from "@/lib/disc-ia.functions";
import { listarPlanosDisc, salvarPlanoDisc } from "@/lib/disc-plano.functions";
import { useMentoria, type Cliente } from "@/lib/mentoria-store";
import { conviteParaAnalise, mesclarAnalisesDisc } from "@/lib/disc-convites";
import { useDiscConvites } from "@/lib/use-disc-convites";

export const Route = createFileRoute("/_authenticated/disc")({
  validateSearch: (search: { cliente?: unknown }): { cliente?: string } =>
    typeof search.cliente === "string" && search.cliente.length <= 80 ? { cliente: search.cliente } : {},
  head: () => ({
    meta: [
      { title: "Análise Comportamental DISC — Mentoria OS" },
      { name: "description", content: "Teste DISC Crescimento de Verdade: envio por link, Essência × Postura, leitura de perfil e dossiê." },
      { property: "og:title", content: "Análise Comportamental DISC — Mentoria OS" },
      { property: "og:description", content: "Avaliações DISC vinculadas aos clientes, com cálculo reproduzível e interpretação estratégica." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: DiscPage,
});

type Texto = Record<string, unknown>;

function BlocoTexto({ dados }: { dados: Texto }) {
  return (
    <div className="space-y-4 text-sm leading-relaxed">
      {Object.entries(dados).map(([k, v]) => (
        <div key={k}>
          <p className="font-semibold capitalize">{k.replace(/_/g, " ")}</p>
          {Array.isArray(v) ? <ul className="mt-1 list-disc pl-5">{v.map((i, n) => <li key={n}>{String(i)}</li>)}</ul>
            : v && typeof v === "object" ? <BlocoTexto dados={v as Texto} />
            : <p className="mt-1 whitespace-pre-wrap text-muted-foreground">{String(v)}</p>}
        </div>
      ))}
    </div>
  );
}

function DiscPage() {
  const { clientes } = useMentoria();
  const { cliente: clienteId = "" } = Route.useSearch();
  const navigate = useNavigate();
  const gerar = useServerFn(gerarTextoDisc);
  const salvarPlano = useServerFn(salvarPlanoDisc);
  const listarPlanos = useServerFn(listarPlanosDisc);
  const [analisesLocais, setAnalises] = useState<AnaliseDisc[]>([]);
  const [analiseSelecionada, setAnaliseSelecionada] = useState("");
  const { consulta, criacao } = useDiscConvites();
  const convites = consulta.data ?? [];
  const analises = useMemo(() => mesclarAnalisesDisc(analisesLocais, (consulta.data ?? []).flatMap(c => {
    const analise = conviteParaAnalise(c);
    return analise ? [analise] : [];
  })), [analisesLocais, consulta.data]);
  // A received assessment remains accessible on a new browser even if the
  // browser-local customer directory does not contain its original client.
  const clientesDisc: Array<Pick<Cliente, "id" | "nome" | "empresa" | "objetivo" | "telefone" | "email">> = [...clientes];
  for (const convite of convites) {
    if (!clientesDisc.some(c => c.id === convite.cliente_id)) clientesDisc.push({
      id: convite.cliente_id, nome: convite.cliente_nome, telefone: "", email: "", objetivo: "",
    });
  }
  const [leitura, setLeitura] = useState("");
  const [gerando, setGerando] = useState<"" | "leitura" | "dossie" | "plano">("");
  const [aba, setAba] = useState("resultado");
  const [planosNuvem, setPlanosNuvem] = useState<Array<{ id: string; versao: number; plano: Record<string, unknown>; created_at: string }>>([]);
  const [versaoPlano, setVersaoPlano] = useState<number | null>(null);

  useEffect(() => { setAnalises(lerAnalisesDisc()); }, []);

  useEffect(() => {
    setPlanosNuvem([]); setVersaoPlano(null);
    if (!clienteId) return;
    listarPlanos({ data: { clienteId } })
      .then((r) => { setPlanosNuvem(r.planos as typeof planosNuvem); setVersaoPlano(r.planos[0]?.versao ?? null); })
      .catch(() => { /* sem planos na nuvem ainda */ });
  }, [clienteId]);

  const cliente = clientesDisc.find((item) => item.id === clienteId);
  const historico = useMemo(
    () => analises.filter((i) => !clienteId || i.clienteId === clienteId).sort((a, b) => Date.parse(b.data) - Date.parse(a.data)),
    [analises, clienteId],
  );
  const atual = clienteId ? historico.find(a => a.id === analiseSelecionada) ?? historico[0] : undefined;
  useEffect(() => { setLeitura(atual?.leituraConsultor ?? ""); }, [atual?.id]);

  function gravar(proxima: AnaliseDisc[]) {
    try { salvarAnalisesDisc(proxima); setAnalises(proxima); return true; }
    catch { toast.error("Não foi possível salvar neste navegador."); return false; }
  }
  const adicionar = (a: AnaliseDisc) => setAnalises((prev) => {
    if (prev.some((x) => x.id === a.id)) return prev;
    const prox = [a, ...prev];
    try { salvarAnalisesDisc(prox); } catch { toast.error("Não foi possível salvar neste navegador."); }
    return prox;
  });
  const atualizar = (id: string, campos: Partial<AnaliseDisc>) => gravar(analises.map((i) => (i.id === id ? { ...i, ...campos } : i)));

  async function gerarTexto(tipo: "leitura" | "dossie" | "plano", a: AnaliseDisc) {
    setGerando(tipo);
    try {
      const r = await gerar({ data: {
        tipo, nome: cliente?.nome ?? "", empresa: cliente?.empresa ?? "", objetivo: cliente?.objetivo ?? "",
        observacao: a.leituraConsultor, natural: a.resultado.natural, adaptado: a.resultado.adaptado,
      } });
      atualizar(a.id, tipo === "leitura" ? { relatorio: r.json } : tipo === "plano" ? { plano: r.json } : { dossie: r.json });
      if (tipo === "plano" && a.clienteId) {
        try {
          const salvo = await salvarPlano({ data: { clienteId: a.clienteId, analiseId: a.id, plano: JSON.parse(r.json) as Record<string, unknown> } });
          const lista = await listarPlanos({ data: { clienteId: a.clienteId } });
          setPlanosNuvem(lista.planos as typeof planosNuvem);
          setVersaoPlano(salvo.versao);
          toast.success(`Plano de ação gerado e salvo na nuvem (versão ${salvo.versao}).`);
        } catch { toast.error("Plano gerado, mas não foi possível salvar na nuvem."); }
      } else {
        toast.success(tipo === "leitura" ? "Leitura de Perfil gerada." : "Dossiê Comportamental gerado.");
      }
    } catch (e) { toast.error(e instanceof Error ? e.message : "Falha ao gerar."); }
    finally { setGerando(""); }
  }

  const parse = (s?: string) => { try { return s ? (JSON.parse(s) as Texto) : null; } catch { return null; } };

  return (
    <AppShell title="Análise Comportamental DISC" subtitle="Essência (natural), Postura (adaptado) e leitura estratégica de cada cliente.">
      <div className="grid gap-4 lg:grid-cols-[1fr_320px]">
        <div>
          <Label htmlFor="cliente-disc">Cliente analisado</Label>
          <Select value={clienteId} onValueChange={(v) => { setAnaliseSelecionada(""); void navigate({ to: "/disc", search: { cliente: v }, replace: true }); }}>
            <SelectTrigger id="cliente-disc" className="mt-2 h-11 bg-card"><SelectValue placeholder="Selecione um cliente" /></SelectTrigger>
            <SelectContent>
              {clientesDisc.map((i) => <SelectItem key={i.id} value={i.id}>{i.nome}{i.empresa ? ` · ${i.empresa}` : ""}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <Card className="border-border/70 shadow-[var(--shadow-soft)]">
          <CardContent className="flex items-center gap-3 p-4">
            <div className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary"><History className="h-5 w-5" /></div>
            <div><p className="text-xs text-muted-foreground">Histórico do cliente</p><p className="font-display text-xl font-semibold">{historico.length} análise(s)</p></div>
          </CardContent>
        </Card>
      </div>

      <DiscConvites cliente={cliente} convites={convites} carregando={consulta.isPending} atualizando={consulta.isFetching}
        criando={criacao.isPending} erro={consulta.isError} onAtualizar={() => { void consulta.refetch(); }}
        onCriar={async () => {
          if (!cliente) throw new Error("Selecione o cliente primeiro.");
          return criacao.mutateAsync({ clienteId: cliente.id, nome: cliente.nome });
        }}
        onAbrir={convite => {
          setAnaliseSelecionada(convite.id); setAba("resultado");
          void navigate({ to: "/disc", search: { cliente: convite.cliente_id }, replace: true });
        }} />
      <ManualDisc key={clienteId} clienteId={clienteId} onSave={adicionar} />

      <Tabs value={aba} onValueChange={setAba} className="mt-7">
        <TabsList className="grid h-auto w-full grid-cols-3 md:w-[520px]">
          <TabsTrigger value="teste"><ClipboardList className="mr-2 h-4 w-4" />Aplicar aqui</TabsTrigger>
          <TabsTrigger value="resultado"><FileChartColumn className="mr-2 h-4 w-4" />Resultados</TabsTrigger>
          <TabsTrigger value="consultor"><BrainCircuit className="mr-2 h-4 w-4" />Leituras</TabsTrigger>
        </TabsList>

        <TabsContent value="teste" className="mt-4 space-y-4">
          {atual && (() => {
            const versaoSel = planosNuvem.find((p) => p.versao === versaoPlano) ?? planosNuvem[0];
            const plano = versaoSel ? (versaoSel.plano as Texto) : parse(atual.plano);
            const rotulos: Record<string, string> = {
              foco_central: "Foco central", semanas_1_4: "Semanas 1 a 4", semanas_5_8: "Semanas 5 a 8",
              semanas_9_12: "Semanas 9 a 12", rituais_semanais: "Rituais semanais",
              sinais_de_progresso: "Sinais de progresso", riscos: "Riscos de recaída",
            };
            return (
              <Card className="border-border/70 shadow-[var(--shadow-soft)]"><CardContent className="p-5 md:p-7">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="font-display text-lg font-semibold">Plano de ação — próximas 8 a 12 semanas</h2>
                    <p className="mt-1 text-sm text-muted-foreground">O que {cliente?.nome ?? "o mentorado"} precisa fazer para mudar o comportamento ou estado atual, com base no DISC. Salvo na nuvem, vinculado ao mentorado.</p>
                  </div>
                  <Button variant={plano ? "outline" : "default"} disabled={!!gerando} onClick={() => void gerarTexto("plano", atual)}>
                    {gerando === "plano" ? <><Loader2 className="animate-spin" /> Gerando…</> : plano ? "Gerar nova versão" : "Gerar plano de ação"}
                  </Button>
                </div>
                {planosNuvem.length > 0 && (
                  <div className="mt-4 flex flex-wrap items-center gap-2">
                    <span className="text-xs text-muted-foreground">Versões salvas:</span>
                    {planosNuvem.map((p) => (
                      <Button key={p.id} size="sm" variant={(versaoSel?.versao ?? versaoPlano) === p.versao ? "default" : "outline"} onClick={() => setVersaoPlano(p.versao)}>
                        v{p.versao} · {new Date(p.created_at).toLocaleDateString("pt-BR")}
                      </Button>
                    ))}
                  </div>
                )}
                {plano && (
                  <div className="mt-5 space-y-4 text-sm leading-relaxed">
                    {Object.entries(plano).map(([k, v]) => (
                      <div key={k}>
                        <p className="font-semibold">{rotulos[k] ?? k.replace(/_/g, " ")}</p>
                        {Array.isArray(v)
                          ? <ul className="mt-1 list-disc pl-5">{v.map((i, n) => <li key={n}>{String(i)}</li>)}</ul>
                          : <p className="mt-1 whitespace-pre-wrap text-muted-foreground">{String(v)}</p>}
                      </div>
                    ))}
                  </div>
                )}
                {versaoSel && cliente && <DiscPlanoCompartilhar key={`${clienteId}-${versaoSel.id}`} clienteId={clienteId} nome={cliente.nome} email={cliente.email} planoId={versaoSel.id} versao={versaoSel.versao} />}
              </CardContent></Card>
            );
          })()}
          <Card className="border-border/70 shadow-[var(--shadow-soft)]"><CardContent className="p-5 md:p-7">
            {!cliente ? <p className="text-sm text-muted-foreground">Selecione o cliente para aplicar o teste em reunião.</p> : (
              <DiscQuestionario key={clienteId} textoFinal="Salvar resultado" onConcluir={(respostas) => {
                const resultado = calcularDisc(respostas.map((r) => ({ questao: r.bloco, mais: r.mais!, menos: r.menos! })));
                adicionar({ id: crypto.randomUUID(), clienteId, data: new Date().toISOString(), origem: "Teste DISC aplicado pelo mentor",
                  respostas: respostas.map((r) => ({ questao: r.bloco, mais: r.mais!, menos: r.menos! })), leituraConsultor: "", resultado });
                toast.success("Resultado salvo no histórico.");
                setAba("resultado");
              }} />
            )}
          </CardContent></Card>
        </TabsContent>

        <TabsContent value="resultado" className="mt-4">
          {historico.length === 0 ? (
            <Card className="border-border/70"><CardContent className="p-10 text-center">
              <FileChartColumn className="mx-auto h-8 w-8 text-muted-foreground" />
              <h2 className="mt-3 font-display text-lg font-semibold">{consulta.isPending ? "Consultando resultados…" : consulta.isError ? "Resultados indisponíveis no momento" : "Nenhum resultado ainda"}</h2>
              <p className="mx-auto mt-1 max-w-md text-sm text-muted-foreground">{consulta.isError ? "Use Atualizar respostas para consultar novamente os testes salvos no sistema." : "Envie o link, aplique o teste aqui ou importe um laudo anterior."}</p>
            </CardContent></Card>
          ) : (
            <div className="space-y-4">
              {analiseSelecionada && <Button variant="outline" onClick={() => setAnaliseSelecionada("")}>Ver todo o histórico</Button>}
              {historico.filter(a => !analiseSelecionada || a.id === analiseSelecionada).map((a) => (
                <Card key={a.id} className="border-border/70 shadow-[var(--shadow-soft)]"><CardContent className="p-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <div className="font-semibold">Perfil {a.resultado.predominante}/{a.resultado.secundario} {temDistorcao(a.resultado) && <Badge variant="destructive" className="ml-2">Distorção comportamental</Badge>}</div>
                      <p className="text-xs text-muted-foreground">{new Date(a.data).toLocaleDateString("pt-BR")} · {a.origem || "Teste DISC"}{!clienteId && ` · ${clientesDisc.find((c) => c.id === a.clienteId)?.nome ?? ""}`}</p>
                    </div>
                  </div>
                  <div className="mt-4"><DiscGraficos natural={a.resultado.natural} adaptado={a.resultado.adaptado} /></div>
                  <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
                    {FATORES_DISC.map((f) => {
                      const d = a.resultado.adaptado[f.id] - a.resultado.natural[f.id];
                      return <div key={f.id} className="rounded-md bg-secondary p-3 text-xs">
                        <strong className="text-sm">{f.id}</strong> {Math.round(a.resultado.natural[f.id])} → {Math.round(a.resultado.adaptado[f.id])} ({d >= 0 ? "+" : ""}{Math.round(d)})
                        <p className="text-muted-foreground">{classificarDiferenca(d)}</p>
                      </div>;
                    })}
                  </div>
                </CardContent></Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="consultor" className="mt-4 space-y-4">
          {!atual ? <p className="text-sm text-muted-foreground">Selecione um cliente com resultado para gerar as leituras.</p> : <>
            <Card className="border-border/70 shadow-[var(--shadow-soft)]"><CardContent className="p-5 md:p-7">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-display text-lg font-semibold">Perfil completo de {cliente?.nome ?? "cliente"}</h2>
                  <p className="mt-1 text-xs text-muted-foreground">{new Date(atual.data).toLocaleDateString("pt-BR")} · {atual.origem || "Teste DISC"}</p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="secondary">Perfil {atual.resultado.predominante}/{atual.resultado.secundario}</Badge>
                  {temDistorcao(atual.resultado) && <Badge variant="destructive">Distorção comportamental</Badge>}
                </div>
              </div>
              <div className="mt-4"><DiscGraficos natural={atual.resultado.natural} adaptado={atual.resultado.adaptado} /></div>
              <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
                {FATORES_DISC.map((f) => {
                  const d = atual.resultado.adaptado[f.id] - atual.resultado.natural[f.id];
                  return <div key={f.id} className="rounded-md bg-secondary p-3 text-xs">
                    <p><strong className="text-sm">{f.id}</strong> · {f.nome}</p>
                    <p className="mt-1">Essência {Math.round(atual.resultado.natural[f.id])} → Postura {Math.round(atual.resultado.adaptado[f.id])} ({d >= 0 ? "+" : ""}{Math.round(d)})</p>
                    <p className="text-muted-foreground">{classificarDiferenca(d)}</p>
                  </div>;
                })}
              </div>
              <div className="mt-4 grid gap-3 text-sm md:grid-cols-2">
                <div className="rounded-md border border-border/70 p-3">
                  <p className="font-semibold">Essência (natural)</p>
                  <p className="mt-1 text-muted-foreground">Fator mais alto: {FATORES_DISC.find((f) => f.id === atual.resultado.predominante)?.nome} ({Math.round(atual.resultado.natural[atual.resultado.predominante])}). É o jeito espontâneo de agir de {cliente?.nome ?? "o cliente"}.</p>
                </div>
                <div className="rounded-md border border-border/70 p-3">
                  <p className="font-semibold">Postura (adaptado)</p>
                  <p className="mt-1 text-muted-foreground">Como se apresenta hoje no ambiente de trabalho. Distâncias grandes em relação à Essência indicam esforço e desgaste.</p>
                </div>
              </div>
            </CardContent></Card>
            <Card className="border-border/70"><CardContent className="p-5 md:p-7">
              <div className="flex items-start gap-3">
                <Sparkles className="mt-1 h-5 w-5 text-primary" />
                <div><h2 className="font-display text-lg font-semibold">Observação do consultor</h2>
                  <p className="mt-1 text-sm text-muted-foreground">Percepções de reuniões. A IA cruza com o DISC, mas nunca altera as notas.</p></div>
              </div>
              <Textarea value={leitura} onChange={(e) => setLeitura(e.target.value)} className="mt-5 min-h-32" maxLength={4000} placeholder="Pontos que se confirmam, contrastes percebidos, comportamentos a investigar…" />
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                <p className="flex items-center gap-2 text-xs text-muted-foreground"><ShieldCheck className="h-4 w-4" />Uso interno — o cliente vê só os gráficos</p>
                <Button onClick={() => atualizar(atual.id, { leituraConsultor: leitura }) && toast.success("Observação salva.")}><Save /> Salvar observação</Button>
              </div>
            </CardContent></Card>
            {([["leitura", "Leitura de Perfil", atual.relatorio], ["dossie", "Dossiê Comportamental", atual.dossie]] as const).map(([tipo, titulo, salvo]) => {
              const dados = parse(salvo);
              return <Card key={tipo} className="border-border/70"><CardContent className="p-5 md:p-7">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h3 className="font-display text-lg font-semibold">{titulo}</h3>
                  <Button variant={dados ? "outline" : "default"} disabled={!!gerando} onClick={() => void gerarTexto(tipo, { ...atual, leituraConsultor: leitura })}>
                    {gerando === tipo ? <><Loader2 className="animate-spin" /> Gerando… {tipo === "dossie" && "(pode levar 1–2 min)"}</> : dados ? "Gerar de novo" : `Gerar ${titulo}`}
                  </Button>
                </div>
                {dados && <div className="mt-5"><BlocoTexto dados={dados} /></div>}
              </CardContent></Card>;
            })}
          </>}
        </TabsContent>
      </Tabs>

      {cliente && (
        <p className="mt-6 text-center text-xs text-muted-foreground">
          Análise vinculada a {cliente.nome}. <Link to="/clientes" className="font-medium text-primary">Voltar aos clientes</Link>
        </p>
      )}
    </AppShell>
  );
}
