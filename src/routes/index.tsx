import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowUpRight, CalendarClock, CheckCircle2, TrendingUp, Users } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { moeda, useMentoria } from "@/lib/mentoria-store";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Painel — Mentoria OS" },
      {
        name: "description",
        content: "Visão geral da sua mentoria: sessões do dia, clientes ativos e receita recorrente.",
      },
      { property: "og:title", content: "Painel — Mentoria OS" },
      {
        property: "og:description",
        content: "Sessões do dia, clientes ativos e receita recorrente da sua mentoria.",
      },
    ],
  }),
  component: Painel,
});

const fmtData = (iso: string) =>
  new Date(iso).toLocaleString("pt-BR", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });

function Painel() {
  const { clientes, sessoes, clienteById } = useMentoria();

  const ativos = clientes.filter((c) => c.status === "ativo");
  const mrr = ativos.reduce((s, c) => s + c.valorMensal, 0);
  const agora = Date.now();
  const proximas = sessoes
    .filter((s) => s.status === "agendada" && new Date(s.data).getTime() >= agora - 3600_000)
    .sort((a, b) => +new Date(a.data) - +new Date(b.data));
  const realizadasMes = sessoes.filter(
    (s) => s.status === "realizada" && new Date(s.data).getMonth() === new Date().getMonth(),
  ).length;

  const kpis = [
    { label: "Clientes ativos", valor: String(ativos.length), icon: Users },
    { label: "Receita recorrente", valor: moeda(mrr), icon: TrendingUp },
    { label: "Sessões agendadas", valor: String(proximas.length), icon: CalendarClock },
    { label: "Realizadas no mês", valor: String(realizadasMes), icon: CheckCircle2 },
  ];

  return (
    <AppShell
      title="Bom te ver por aqui 👋"
      subtitle="Seu centro de comando: acompanhe as sessões do dia, o andamento dos clientes e a saúde financeira da mentoria."
      action={
        <Button asChild variant="secondary" className="rounded-full">
          <Link to="/agenda">Ver agenda</Link>
        </Button>
      }
    >
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {kpis.map((k) => (
          <Card key={k.label} className="border-border/70 shadow-[var(--shadow-soft)]">
            <CardContent className="p-4">
              <k.icon className="h-4 w-4 text-primary" />
              <p className="mt-3 font-display text-xl font-semibold">{k.valor}</p>
              <p className="text-xs text-muted-foreground">{k.label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-5">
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
                      {clienteById(s.clienteId)?.nome ?? "Cliente"} · {fmtData(s.data)} · {s.duracao}min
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
            <CardContent className="divide-y divide-border p-0">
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
                    <p className="truncate text-xs text-muted-foreground">{c.objetivo}</p>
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
