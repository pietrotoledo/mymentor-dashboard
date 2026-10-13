import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  BrainCircuit,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  FileChartColumn,
  History,
  LockKeyhole,
  Save,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";
import { AppShell } from "@/components/AppShell";
import { ManualDisc } from "@/components/ManualDisc";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import {
  DISC_CONFIGURADO,
  FATORES_DISC,
  QUESTOES_DISC,
  TOTAL_ETAPAS_DISC,
  lerAnalisesDisc,
  salvarAnalisesDisc,
  type AnaliseDisc,
  type RespostaDisc,
} from "@/lib/disc";
import { useMentoria } from "@/lib/mentoria-store";

export const Route = createFileRoute("/_authenticated/disc")({
  validateSearch: (search: { cliente?: unknown }): { cliente?: string } =>
    typeof search.cliente === "string" && search.cliente.length <= 80
      ? { cliente: search.cliente }
      : {},
  head: () => ({
    meta: [
      { title: "Análise Comportamental DISC — Mentoria OS" },
      {
        name: "description",
        content:
          "Teste DISC, comparação dos perfis Natural e Adaptado e histórico comportamental dos clientes.",
      },
      { property: "og:title", content: "Análise Comportamental DISC — Mentoria OS" },
      {
        property: "og:description",
        content:
          "Avaliações DISC vinculadas aos clientes, com cálculo reproduzível e interpretação estratégica.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: DiscPage,
});

const DRAFT_KEY = "mentoria-disc-draft-v1";

function DiscPage() {
  const { clientes } = useMentoria();
  const { cliente: clienteDaUrl } = Route.useSearch();
  const navigate = useNavigate();
  const [clienteId, setClienteId] = useState(clienteDaUrl ?? "");
  const [analises, setAnalises] = useState<AnaliseDisc[]>([]);
  const [etapa, setEtapa] = useState(0);
  const [respostas, setRespostas] = useState<RespostaDisc[]>([]);
  const [mais, setMais] = useState("");
  const [menos, setMenos] = useState("");
  const [leitura, setLeitura] = useState("");
  const [draftLoaded, setDraftLoaded] = useState(false);

  useEffect(() => {
    setAnalises(lerAnalisesDisc());
    setClienteId(clienteDaUrl ?? "");
    setEtapa(0);
    setRespostas([]);
    setMais("");
    setMenos("");
    try {
      const raw = localStorage.getItem(DRAFT_KEY);
      if (!raw) return;
      const draft = JSON.parse(raw) as {
        clienteId?: string;
        etapa?: number;
        respostas?: RespostaDisc[];
      };
      if (clienteDaUrl && draft.clienteId !== clienteDaUrl) return;
      if (draft.clienteId) setClienteId(draft.clienteId);
      if (typeof draft.etapa === "number") setEtapa(draft.etapa);
      if (draft.respostas) setRespostas(draft.respostas);
    } catch {
      // Um rascunho inválido não deve bloquear a ferramenta.
    } finally {
      setDraftLoaded(true);
    }
  }, [clienteDaUrl]);

  useEffect(() => {
    if (!draftLoaded || !clienteId || (clienteDaUrl && clienteId !== clienteDaUrl)) return;
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify({ clienteId, etapa, respostas }));
    } catch {
      toast.error("Não foi possível salvar o rascunho DISC neste navegador.");
    }
  }, [clienteId, etapa, respostas, draftLoaded, clienteDaUrl]);

  const cliente = clientes.find((item) => item.id === clienteId);
  const historico = useMemo(
    () =>
      analises
        .filter((item) => !clienteId || item.clienteId === clienteId)
        .sort((a, b) => Date.parse(b.data) - Date.parse(a.data)),
    [analises, clienteId],
  );
  const questaoAtual = QUESTOES_DISC[etapa];
  const leituraAtual = historico[0]?.leituraConsultor ?? "";
  useEffect(() => {
    setLeitura(leituraAtual);
  }, [clienteId, leituraAtual]);

  function selecionarMais(id: string) {
    setMais(id);
    if (menos === id) setMenos("");
  }

  function selecionarMenos(id: string) {
    setMenos(id);
    if (mais === id) setMais("");
  }

  function avancar() {
    if (!questaoAtual || !mais || !menos || mais === menos) return;
    const atualizada = [
      ...respostas.filter((item) => item.questao !== questaoAtual.numero),
      { questao: questaoAtual.numero, mais, menos },
    ];
    setRespostas(atualizada);
    if (etapa < TOTAL_ETAPAS_DISC - 1) {
      const seguinte = atualizada.find((item) => item.questao === etapa + 2);
      setEtapa((valor) => valor + 1);
      setMais(seguinte?.mais ?? "");
      setMenos(seguinte?.menos ?? "");
    }
  }

  function voltar() {
    if (etapa === 0) return;
    const anterior = respostas.find((item) => item.questao === etapa);
    setEtapa((valor) => valor - 1);
    setMais(anterior?.mais ?? "");
    setMenos(anterior?.menos ?? "");
  }

  function salvarLeitura() {
    if (!clienteId) {
      toast.error("Selecione um cliente primeiro.");
      return;
    }
    const atual = historico[0];
    if (!atual) {
      toast.error("Registre um resultado antes de salvar a leitura.");
      return;
    }
    const proxima = analises.map((item) =>
      item.id === atual.id ? { ...item, leituraConsultor: leitura.slice(0, 4000) } : item,
    );
    try {
      salvarAnalisesDisc(proxima);
    } catch {
      toast.error("Não foi possível salvar a leitura neste navegador.");
      return;
    }
    setAnalises(proxima);
    toast.success(
      historico.length
        ? "Leitura estratégica salva."
        : "A leitura será vinculada ao primeiro resultado deste cliente.",
    );
  }

  return (
    <AppShell
      title="Análise Comportamental DISC"
      subtitle="Perfil Natural, Perfil Adaptado e leitura estratégica para apoiar cada cliente."
    >
      <div className="grid gap-4 lg:grid-cols-[1fr_320px]">
        <div>
          <Label htmlFor="cliente-disc">Cliente analisado</Label>
          <Select
            value={clienteId}
            onValueChange={(value) => {
              void navigate({ to: "/disc", search: { cliente: value }, replace: true });
            }}
          >
            <SelectTrigger id="cliente-disc" className="mt-2 h-11 bg-card">
              <SelectValue placeholder="Selecione um cliente" />
            </SelectTrigger>
            <SelectContent>
              {clientes.map((item) => (
                <SelectItem key={item.id} value={item.id}>
                  {item.nome}
                  {item.empresa ? ` · ${item.empresa}` : ""}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <Card className="border-border/70 shadow-[var(--shadow-soft)]">
          <CardContent className="flex items-center gap-3 p-4">
            <div className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
              <History className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Histórico do cliente</p>
              <p className="font-display text-xl font-semibold">{historico.length} análise(s)</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {!DISC_CONFIGURADO && (
        <Alert className="mt-5 border-amber-500/30 bg-amber-500/5">
          <LockKeyhole className="h-4 w-4 text-amber-600" />
          <AlertTitle>Base original necessária para liberar o teste</AlertTitle>
          <AlertDescription className="mt-1 leading-relaxed">
            A área está pronta, mas o arquivo enviado não traz as 24 listas de características, os
            pesos nem a tabela de conversão. Para preservar a precisão do DISC, o sistema não cria
            perguntas ou pontuações por conta própria.
          </AlertDescription>
        </Alert>
      )}

      <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {FATORES_DISC.map((fator) => (
          <Card
            key={fator.id}
            className="overflow-hidden border-border/70 shadow-[var(--shadow-soft)]"
          >
            <div className={`h-1.5 ${fator.classe}`} />
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <span className="font-display text-2xl font-bold">{fator.id}</span>
                <span className="text-sm font-semibold">{fator.nome}</span>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                {fator.descricao}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      <ManualDisc
        key={clienteId}
        clienteId={clienteId}
        onSave={(analise) => {
          const proxima = [analise, ...analises];
          salvarAnalisesDisc(proxima);
          setAnalises(proxima);
        }}
      />

      <Tabs defaultValue="resultado" className="mt-7">
        <TabsList className="grid h-auto w-full grid-cols-3 md:w-[520px]">
          <TabsTrigger value="teste">
            <ClipboardList className="mr-2 h-4 w-4" />
            Teste
          </TabsTrigger>
          <TabsTrigger value="resultado">
            <FileChartColumn className="mr-2 h-4 w-4" />
            Resultados
          </TabsTrigger>
          <TabsTrigger value="consultor">
            <BrainCircuit className="mr-2 h-4 w-4" />
            Consultor
          </TabsTrigger>
        </TabsList>

        <TabsContent value="teste" className="mt-4">
          <Card className="border-border/70 shadow-[var(--shadow-soft)]">
            <CardContent className="p-5 md:p-7">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <Badge variant="secondary">
                    Etapa {etapa + 1} de {TOTAL_ETAPAS_DISC}
                  </Badge>
                  <h2 className="mt-3 font-display text-xl font-semibold">
                    Qual característica mais e menos combina?
                  </h2>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Uma etapa por vez, com retomada automática do progresso.
                  </p>
                </div>
                <span className="hidden font-display text-3xl font-semibold text-primary md:block">
                  {Math.round(((etapa + 1) / TOTAL_ETAPAS_DISC) * 100)}%
                </span>
              </div>
              <Progress value={((etapa + 1) / TOTAL_ETAPAS_DISC) * 100} className="mt-5" />

              {questaoAtual ? (
                <div className="mt-7 space-y-3">
                  {questaoAtual.opcoes.map((opcao) => (
                    <div
                      key={opcao.id}
                      className="grid items-center gap-3 rounded-lg border border-border p-4 sm:grid-cols-[1fr_auto_auto]"
                    >
                      <p className="font-medium">{opcao.texto}</p>
                      <Button
                        type="button"
                        variant={mais === opcao.id ? "default" : "outline"}
                        onClick={() => selecionarMais(opcao.id)}
                      >
                        MAIS
                      </Button>
                      <Button
                        type="button"
                        variant={menos === opcao.id ? "secondary" : "outline"}
                        onClick={() => selecionarMenos(opcao.id)}
                      >
                        MENOS
                      </Button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="mt-7 rounded-lg border border-dashed border-border bg-secondary/30 px-5 py-12 text-center">
                  <LockKeyhole className="mx-auto h-7 w-7 text-muted-foreground" />
                  <p className="mt-3 font-semibold">Questões aguardando a tabela original</p>
                  <p className="mx-auto mt-1 max-w-lg text-sm text-muted-foreground">
                    Assim que a base for fornecida, as 24 etapas aparecerão aqui com todas as
                    validações previstas.
                  </p>
                </div>
              )}

              <div className="mt-6 flex justify-between">
                <Button
                  type="button"
                  variant="outline"
                  onClick={voltar}
                  disabled={etapa === 0 || !DISC_CONFIGURADO}
                >
                  <ChevronLeft /> Voltar
                </Button>
                <Button
                  type="button"
                  onClick={avancar}
                  disabled={!DISC_CONFIGURADO || !mais || !menos || mais === menos}
                >
                  Avançar <ChevronRight />
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="resultado" className="mt-4">
          {historico.length === 0 ? (
            <Card className="border-border/70 shadow-[var(--shadow-soft)]">
              <CardContent className="p-10 text-center">
                <FileChartColumn className="mx-auto h-8 w-8 text-muted-foreground" />
                <h2 className="mt-3 font-display text-lg font-semibold">
                  Nenhum resultado concluído
                </h2>
                <p className="mx-auto mt-1 max-w-md text-sm text-muted-foreground">
                  Os gráficos Natural × Adaptado, percentuais, predominância e diferenças aparecerão
                  após o primeiro teste válido.
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-3">
              {historico.map((analise) => (
                <Card key={analise.id} className="border-border/70 shadow-[var(--shadow-soft)]">
                  <CardContent className="p-5">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <p className="font-semibold">
                          Perfil {analise.resultado.predominante}/{analise.resultado.secundario}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {new Date(analise.data).toLocaleDateString("pt-BR")}
                        </p>
                      </div>
                      <span className="text-xs text-muted-foreground">
                        {analise.origem || "Teste DISC"}
                      </span>
                    </div>
                    <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                      {FATORES_DISC.map((fator) => (
                        <div key={fator.id} className="rounded-md bg-secondary p-3 text-sm">
                          <strong>{fator.id}</strong>
                          <p>Natural: {analise.resultado.natural[fator.id]}%</p>
                          <p>Adaptado: {analise.resultado.adaptado[fator.id]}%</p>
                        </div>
                      ))}
                    </div>
                    {analise.leituraConsultor && (
                      <p className="mt-4 whitespace-pre-wrap text-sm">{analise.leituraConsultor}</p>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="consultor" className="mt-4">
          <Card className="border-border/70 shadow-[var(--shadow-soft)]">
            <CardContent className="p-5 md:p-7">
              <div className="flex items-start gap-3">
                <Sparkles className="mt-1 h-5 w-5 text-primary" />
                <div>
                  <h2 className="font-display text-lg font-semibold">
                    Leitura Estratégica do Consultor
                  </h2>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Registre percepções de entrevistas, reuniões e atendimentos. Elas nunca alteram
                    a pontuação matemática.
                  </p>
                </div>
              </div>
              <Textarea
                value={leitura}
                onChange={(event) => setLeitura(event.target.value)}
                className="mt-5 min-h-40"
                maxLength={4000}
                placeholder="Pontos que se confirmam, contrastes percebidos, comportamentos a investigar e oportunidades de desenvolvimento…"
              />
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                <p className="flex items-center gap-2 text-xs text-muted-foreground">
                  <ShieldCheck className="h-4 w-4" />
                  Observação humana separada do cálculo DISC
                </p>
                <Button onClick={salvarLeitura} disabled={!clienteId}>
                  <Save /> Salvar leitura
                </Button>
              </div>
            </CardContent>
          </Card>

          <div className="mt-4 grid gap-3 md:grid-cols-2">
            {[
              {
                titulo: "Relatório comportamental",
                texto: "13 áreas de interpretação, comunicação, liderança e recomendações.",
              },
              {
                titulo: "Dossiê Mestre",
                texto: "Leitura aprofundada para liderança, vendas, delegação e evolução.",
              },
            ].map((item) => (
              <Card key={item.titulo} className="border-border/70">
                <CardContent className="p-5">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-primary" />
                    <h3 className="font-semibold">{item.titulo}</h3>
                  </div>
                  <p className="mt-2 text-sm text-muted-foreground">{item.texto}</p>
                  <Button className="mt-4" variant="outline" disabled={!historico.length}>
                    Gerar após o resultado
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>

      {cliente && (
        <p className="mt-6 text-center text-xs text-muted-foreground">
          Análise vinculada a {cliente.nome}.{" "}
          <Link to="/clientes" className="font-medium text-primary">
            Voltar aos clientes
          </Link>
        </p>
      )}
    </AppShell>
  );
}
