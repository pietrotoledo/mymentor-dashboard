import { createFileRoute } from "@tanstack/react-router";
import { useMemo } from "react";
import {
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
import { AppShell } from "@/components/AppShell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { moeda, useMentoria } from "@/lib/mentoria-store";

export const Route = createFileRoute("/_authenticated/relatorios")({
  head: () => ({
    meta: [
      { title: "Relatórios — Mentoria OS" },
      {
        name: "description",
        content: "Relatórios de sessões realizadas, receita por plano e engajamento dos mentorados.",
      },
      { property: "og:title", content: "Relatórios — Mentoria OS" },
      {
        property: "og:description",
        content: "Acompanhe receita, sessões e engajamento da sua mentoria em gráficos claros.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: RelatoriosPage,
});

const CORES = ["var(--chart-1)", "var(--chart-2)", "var(--chart-3)", "var(--chart-4)"];
const MESES = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"];

function RelatoriosPage() {
  const { clientes, sessoes, clienteById } = useMentoria();

  const porMes = useMemo(() => {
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
      return { mes: MESES[d.getMonth()], realizadas };
    });
  }, [sessoes]);

  const porPlano = useMemo(() => {
    const map = new Map<string, number>();
    clientes
      .filter((c) => c.status === "ativo")
      .forEach((c) => map.set(c.plano, (map.get(c.plano) ?? 0) + c.valorMensal));
    return [...map.entries()].map(([name, value]) => ({ name, value }));
  }, [clientes]);

  const ranking = useMemo(
    () =>
      clientes
        .map((c) => ({
          nome: c.nome,
          realizadas: sessoes.filter((s) => s.clienteId === c.id && s.status === "realizada").length,
        }))
        .sort((a, b) => b.realizadas - a.realizadas)
        .slice(0, 5),
    [clientes, sessoes],
  );

  const totalRealizadas = sessoes.filter((s) => s.status === "realizada").length;
  const canceladas = sessoes.filter((s) => s.status === "cancelada").length;
  const taxa = totalRealizadas + canceladas > 0
    ? Math.round((totalRealizadas / (totalRealizadas + canceladas)) * 100)
    : 100;
  const receita = clientes.filter((c) => c.status === "ativo").reduce((s, c) => s + c.valorMensal, 0);
  const ticket = clientes.filter((c) => c.status === "ativo").length
    ? receita / clientes.filter((c) => c.status === "ativo").length
    : 0;

  const resumo = [
    { label: "Sessões realizadas", valor: String(totalRealizadas) },
    { label: "Taxa de comparecimento", valor: `${taxa}%` },
    { label: "Receita recorrente", valor: moeda(receita) },
    { label: "Ticket médio", valor: moeda(ticket) },
  ];

  const proximas = sessoes.filter((s) => s.status === "agendada").length;

  return (
    <AppShell
      title="Relatórios"
      subtitle="Os números da sua mentoria: entrega de sessões, receita por plano e engajamento por mentorado."
    >
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {resumo.map((r) => (
          <Card key={r.label} className="border-border/70 shadow-[var(--shadow-soft)]">
            <CardContent className="p-4">
              <p className="font-display text-xl font-semibold">{r.valor}</p>
              <p className="text-xs text-muted-foreground">{r.label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <Card className="border-border/70">
          <CardHeader>
            <CardTitle className="font-display text-base">Sessões realizadas por mês</CardTitle>
          </CardHeader>
          <CardContent className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={porMes}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                <XAxis dataKey="mes" tickLine={false} axisLine={false} fontSize={12} />
                <YAxis allowDecimals={false} tickLine={false} axisLine={false} fontSize={12} />
                <Tooltip
                  contentStyle={{
                    background: "var(--card)",
                    border: "1px solid var(--border)",
                    borderRadius: 12,
                    fontSize: 12,
                  }}
                />
                <Bar dataKey="realizadas" fill="var(--chart-1)" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="border-border/70">
          <CardHeader>
            <CardTitle className="font-display text-base">Receita por plano</CardTitle>
          </CardHeader>
          <CardContent className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={porPlano}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={55}
                  outerRadius={85}
                  paddingAngle={3}
                >
                  {porPlano.map((_, i) => (
                    <Cell key={i} fill={CORES[i % CORES.length]} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(v: number) => moeda(v)}
                  contentStyle={{
                    background: "var(--card)",
                    border: "1px solid var(--border)",
                    borderRadius: 12,
                    fontSize: 12,
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="-mt-4 flex flex-wrap justify-center gap-3 text-xs text-muted-foreground">
              {porPlano.map((p, i) => (
                <span key={p.name} className="flex items-center gap-1.5">
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ background: CORES[i % CORES.length] }}
                  />
                  {p.name} · {moeda(p.value)}
                </span>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="mt-4 border-border/70">
        <CardHeader>
          <CardTitle className="font-display text-base">Engajamento por mentorado</CardTitle>
        </CardHeader>
        <CardContent className="divide-y divide-border p-0">
          {ranking.map((r) => (
            <div key={r.nome} className="flex items-center gap-3 px-6 py-3">
              <span className="flex-1 truncate text-sm font-medium">{r.nome}</span>
              <div className="hidden h-1.5 w-40 overflow-hidden rounded-full bg-secondary sm:block">
                <div
                  className="h-full rounded-full bg-accent"
                  style={{
                    width: `${(r.realizadas / Math.max(1, ranking[0]?.realizadas ?? 1)) * 100}%`,
                  }}
                />
              </div>
              <span className="w-24 text-right text-xs text-muted-foreground">
                {r.realizadas} sessões
              </span>
            </div>
          ))}
        </CardContent>
      </Card>

      <p className="mt-4 text-xs text-muted-foreground">
        {proximas} sessões agendadas para os próximos dias ·{" "}
        {clienteById(sessoes[0]?.clienteId ?? "")?.nome ? "dados atualizados agora" : "—"}
      </p>
    </AppShell>
  );
}
