import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { ArrowUpRight, CalendarClock, CheckCircle2, Target, TrendingUp, Users } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ETAPAS, moeda, useMentoria } from "@/lib/mentoria-store";
import { FASES } from "@/lib/metodo";

export const Route = createFileRoute("/_authenticated/painel")({
  head: () => ({
    meta: [
      { title: "Painel visual — Mentoria OS" },
      {
        name: "description",
        content:
          "Dashboard da mentoria: receita recorrente, funil de vendas, sessões da semana e evolução dos mentorados por fase.",
      },
      { property: "og:title", content: "Painel visual — Mentoria OS" },
      {
        property: "og:description",
        content: "Indicadores, gráficos e funil comercial da sua operação de mentoria.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Painel,
});

const MESES = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"];
const CORES = ["var(--chart-1)", "var(--chart-2)", "var(--chart-3)", "var(--chart-4)"];

const fmtData = (iso: string) =>
  new Date(iso).toLocaleString("pt-BR", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });

function Painel() {
  const { clientes, sessoes, leads, clienteById } = useMentoria();

  const ativos = clientes.filter((c) => c.status === "ativo");
  const mrr = ativos.reduce((s, c) => s + c.valorMensal, 0);
  const agora = Date.now();
  const proximas = sessoes
    .filter((s) => s.status === "agendada" && new Date(s.data).getTime() >= agora - 3600_000)
    .sort((a, b) => +new Date(a.data) - +new Date(b.data));
  const realizadasMes = sessoes.filter(
    (s) => s.status === "realizada" && new Date(s.data).getMonth() === new Date().getMonth(),
  ).length;
  const pipeline = leads
    .filter((l) => !["ganho", "perdido"].includes(l.etapa))
    .reduce((s, l) => s + l.valorPotencial, 0);

  const serieMeses = useMemo(() => {
    const hoje = new Date();
    return Array.from({ length: 6 }, (_, i) => {
      const d = new Date(hoje.getFullYear(), hoje.getMonth() - (5 - i), 1);
      const realizadas = sessoes.filter((s) => {
        const sd = new Date(s.data);
        return (
          s.status === "realizada" &&
          sd.getMonth() === d.getMonth() &&
          sd.getFullYear() === d.getFullYear()
        );
      }).length;
      return { mes: MESES[d.getMonth()], sessoes: realizadas };
    });
  }, [sessoes]);

  const funil = useMemo(
    () =>
      ETAPAS.filter((e) => e.id !== "perdido").map((e) => ({
        etapa: e.label,
        leads: leads.filter((l) => l.etapa === e.id).length,
      })),
    [leads],
  );

  const porPlano = useMemo(() => {
    const map = new Map<string, number>();
    ativos.forEach((c) => map.set(c.plano, (map.get(c.plano) ?? 0) + c.valorMensal));
    return [...map.entries()].map(([name, value]) => ({ name, value }));
  }, [ativos]);

  const porFase = useMemo(
    () =>
      FASES.map((f) => ({
        fase: `F${f.numero}`,
        clientes: clientes.filter((c) => c.status !== "concluido" && (c.fase ?? 1) === f.numero)
          .length,
      })),
    [clientes],
  );

  const kpis = [
    { label: "Clientes ativos", valor: String(ativos.length), icon: Users },
    { label: "Receita recorrente", valor: moeda(mrr), icon: TrendingUp },
    { label: "Pipeline no CRM", valor: moeda(pipeline), icon: Target },
    { label: "Sessões agendadas", valor: String(proximas.length), icon: CalendarClock },
    { label: "Realizadas no mês", valor: String(realizadasMes), icon: CheckCircle2 },
  ];

  const tooltipStyle = {
    background: "var(--card)",
    border: "1px solid var(--border)",
    borderRadius: 12,
    fontSize: 12,
    color: "var(--card-foreground)",
  } as const;

  return (
    <AppShell
      title="Painel da operação"
      subtitle="Visão executiva da mentoria: receita, funil comercial, agenda e evolução dos mentorados no método."
      action={
        <Button asChild variant="secondary" className="rounded-full">
          <Link to="/crm">Abrir CRM</Link>
        </Button>
      }
    >
      <section
        className="mb-7 flex flex-wrap items-center justify-between gap-4 rounded-lg border border-border bg-card p-5"
        aria-label="Ações do dia"
      >
        <div>
          <h2 className="font-display text-lg font-semibold">Por onde vamos começar?</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Encontre um cliente ou confira os próximos encontros.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Button asChild className="min-h-12">
            <Link to="/clientes">Pesquisar clientes</Link>
          </Button>
          <Button asChild variant="outline" className="min-h-12">
            <Link to="/agenda">Ver agenda</Link>
          </Button>
        </div>
      </section>
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-3 2xl:grid-cols-5">
        {kpis.map((k) => (
          <Card key={k.label} className="border-border/70 shadow-[var(--shadow-soft)]">
            <CardContent className="p-4">
              <k.icon className="h-4 w-4 text-primary" />
              <p className="mt-3 break-words font-display text-xl font-semibold">{k.valor}</p>
              <p className="text-xs text-muted-foreground">{k.label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-3">
        <Card className="border-border/70 shadow-[var(--shadow-soft)] lg:col-span-2">
          <CardHeader className="pb-2">
            <CardTitle className="font-display text-base">Sessões realizadas (6 meses)</CardTitle>
          </CardHeader>
          <CardContent className="h-[240px] pl-0">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={serieMeses} margin={{ top: 8, right: 16, bottom: 0, left: 0 }}>
                <defs>
                  <linearGradient id="gradSessoes" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--chart-1)" stopOpacity={0.6} />
                    <stop offset="100%" stopColor="var(--chart-1)" stopOpacity={0.05} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                <XAxis dataKey="mes" tickLine={false} axisLine={false} fontSize={12} />
                <YAxis tickLine={false} axisLine={false} fontSize={12} width={32} />
                <Tooltip contentStyle={tooltipStyle} />
                <Area
                  type="monotone"
                  dataKey="sessoes"
                  stroke="var(--chart-1)"
                  strokeWidth={2}
                  fill="url(#gradSessoes)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="border-border/70 shadow-[var(--shadow-soft)]">
          <CardHeader className="pb-2">
            <CardTitle className="font-display text-base">Receita por plano</CardTitle>
          </CardHeader>
          <CardContent className="h-[240px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={porPlano}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={52}
                  outerRadius={82}
                  paddingAngle={3}
                >
                  {porPlano.map((_, i) => (
                    <Cell key={i} fill={CORES[i % CORES.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={tooltipStyle} formatter={(v: number) => moeda(Number(v))} />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <Card className="border-border/70 shadow-[var(--shadow-soft)]">
          <CardHeader className="pb-2">
            <CardTitle className="font-display text-base">Funil comercial</CardTitle>
          </CardHeader>
          <CardContent className="h-[240px] pl-0">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={funil}
                layout="vertical"
                margin={{ top: 4, right: 16, bottom: 0, left: 8 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" horizontal={false} />
                <XAxis type="number" tickLine={false} axisLine={false} fontSize={12} />
                <YAxis
                  type="category"
                  dataKey="etapa"
                  tickLine={false}
                  axisLine={false}
                  fontSize={11}
                  width={92}
                />
                <Tooltip contentStyle={tooltipStyle} cursor={{ fill: "var(--muted)" }} />
                <Bar dataKey="leads" fill="var(--chart-2)" radius={[0, 6, 6, 0]} barSize={18} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="border-border/70 shadow-[var(--shadow-soft)]">
          <CardHeader className="pb-2">
            <CardTitle className="font-display text-base">Mentorados por fase do método</CardTitle>
          </CardHeader>
          <CardContent className="h-[240px] pl-0">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={porFase} margin={{ top: 8, right: 16, bottom: 0, left: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                <XAxis dataKey="fase" tickLine={false} axisLine={false} fontSize={12} />
                <YAxis
                  tickLine={false}
                  axisLine={false}
                  fontSize={12}
                  width={32}
                  allowDecimals={false}
                />
                <Tooltip contentStyle={tooltipStyle} cursor={{ fill: "var(--muted)" }} />
                <Bar dataKey="clientes" fill="var(--chart-3)" radius={[6, 6, 0, 0]} barSize={34} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-5">
        <section className="lg:col-span-3">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold">Próximas sessões</h2>
            <Link to="/agenda" className="text-sm text-primary hover:underline">
              Gerenciar
            </Link>
          </div>
          <div className="space-y-3">
            {proximas.slice(0, 5).map((s) => (
              <Card key={s.id} className="border-border/70">
                <CardContent className="flex items-center gap-3 p-4">
                  <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-secondary text-secondary-foreground">
                    <CalendarClock className="h-5 w-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold">{s.tema}</p>
                    <p className="truncate text-xs text-muted-foreground">
                      {clienteById(s.clienteId)?.nome ?? "Cliente"} · {fmtData(s.data)} ·{" "}
                      {s.duracao}min
                    </p>
                  </div>
                </CardContent>
              </Card>
            ))}
            {proximas.length === 0 && (
              <p className="rounded-xl border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
                Nenhuma sessão agendada.
              </p>
            )}
          </div>
        </section>

        <section className="lg:col-span-2">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold">Clientes ativos</h2>
            <Link to="/clientes" className="text-sm text-primary hover:underline">
              Todos
            </Link>
          </div>
          <Card className="border-border/70">
            <CardContent className="max-h-[420px] divide-y divide-border overflow-y-auto p-0">
              {ativos.map((c) => (
                <div key={c.id} className="flex items-center gap-3 p-4">
                  <div className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
                    {c.nome
                      .split(" ")
                      .map((n) => n[0])
                      .slice(0, 2)
                      .join("")}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{c.nome}</p>
                    <p className="truncate text-xs text-muted-foreground">
                      {c.empresa ?? c.objetivo} · Fase {c.fase ?? 1}
                    </p>
                  </div>
                  <Badge variant="secondary">{c.plano}</Badge>
                </div>
              ))}
            </CardContent>
          </Card>
          <Button asChild variant="outline" className="mt-3 w-full rounded-full">
            <Link to="/relatorios">
              Ver relatórios <ArrowUpRight className="ml-1 h-4 w-4" />
            </Link>
          </Button>
        </section>
      </div>
    </AppShell>
  );
}
