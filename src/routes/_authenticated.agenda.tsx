import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import {
  CalendarPlus,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Sparkles,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { AppShell } from "@/components/AppShell";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import {
  useMentoria,
  type Plano,
  type Sessao,
  type StatusSessao,
} from "@/lib/mentoria-store";

export const Route = createFileRoute("/_authenticated/agenda")({
  head: () => ({
    meta: [
      { title: "Agenda visual de sessões — Mentoria OS" },
      {
        name: "description",
        content:
          "Calendário colorido das suas mentorias: veja o mês inteiro, filtre por dia e confirme sessões em um clique.",
      },
      { property: "og:title", content: "Agenda visual de sessões — Mentoria OS" },
      {
        property: "og:description",
        content: "Calendário colorido com sessões por dia, cliente, plano e status.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AgendaPage,
});

const statusLabel: Record<StatusSessao, string> = {
  agendada: "Agendada",
  realizada: "Realizada",
  cancelada: "Cancelada",
};

const planoStyle: Record<Plano, { bar: string; chip: string; dot: string }> = {
  Essencial: {
    bar: "bg-plan-essencial",
    chip: "bg-plan-essencial-soft text-plan-essencial",
    dot: "bg-plan-essencial",
  },
  Avançado: {
    bar: "bg-plan-avancado",
    chip: "bg-plan-avancado-soft text-plan-avancado",
    dot: "bg-plan-avancado",
  },
  Premium: {
    bar: "bg-plan-premium",
    chip: "bg-plan-premium-soft text-plan-premium",
    dot: "bg-plan-premium",
  },
};

const statusStyle: Record<StatusSessao, string> = {
  agendada: "bg-secondary text-secondary-foreground",
  realizada: "bg-status-realizada-soft text-status-realizada",
  cancelada: "bg-status-cancelada-soft text-status-cancelada",
};

const WEEKDAYS = ["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb", "Dom"];

function dayKey(d: Date | string) {
  const date = typeof d === "string" ? new Date(d) : d;
  return `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
}

function AgendaPage() {
  const { sessoes, clientes, clienteById, addSessao, updateSessao, removeSessao } = useMentoria();
  const [filtro, setFiltro] = useState<StatusSessao | "todas">("todas");
  const [open, setOpen] = useState(false);
  const hoje = new Date();
  const [cursor, setCursor] = useState(new Date(hoje.getFullYear(), hoje.getMonth(), 1));
  const [diaSelecionado, setDiaSelecionado] = useState<string | null>(null);

  const filtradas = useMemo(
    () => (filtro === "todas" ? sessoes : sessoes.filter((s) => s.status === filtro)),
    [sessoes, filtro],
  );

  const porDia = useMemo(() => {
    const map = new Map<string, Sessao[]>();
    for (const s of filtradas) {
      const k = dayKey(s.data);
      map.set(k, [...(map.get(k) ?? []), s]);
    }
    for (const arr of map.values()) arr.sort((a, b) => +new Date(a.data) - +new Date(b.data));
    return map;
  }, [filtradas]);

  const celulas = useMemo(() => {
    const primeiro = new Date(cursor.getFullYear(), cursor.getMonth(), 1);
    const offset = (primeiro.getDay() + 6) % 7; // segunda = 0
    const inicio = new Date(primeiro);
    inicio.setDate(1 - offset);
    return Array.from({ length: 42 }, (_, i) => {
      const d = new Date(inicio);
      d.setDate(inicio.getDate() + i);
      return d;
    });
  }, [cursor]);

  const listaDoDia = useMemo(() => {
    if (diaSelecionado) return porDia.get(diaSelecionado) ?? [];
    return [...filtradas]
      .filter((s) => new Date(s.data).getMonth() === cursor.getMonth())
      .sort((a, b) => +new Date(a.data) - +new Date(b.data));
  }, [diaSelecionado, porDia, filtradas, cursor]);

  const resumoMes = useMemo(() => {
    const doMes = sessoes.filter(
      (s) =>
        new Date(s.data).getMonth() === cursor.getMonth() &&
        new Date(s.data).getFullYear() === cursor.getFullYear(),
    );
    return {
      total: doMes.length,
      agendadas: doMes.filter((s) => s.status === "agendada").length,
      realizadas: doMes.filter((s) => s.status === "realizada").length,
      canceladas: doMes.filter((s) => s.status === "cancelada").length,
      horas: Math.round(doMes.reduce((acc, s) => acc + s.duracao, 0) / 60),
    };
  }, [sessoes, cursor]);

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const clienteId = String(fd.get("clienteId") ?? "");
    const data = String(fd.get("data") ?? "");
    const hora = String(fd.get("hora") ?? "");
    const tema = String(fd.get("tema") ?? "").trim();
    if (!clienteId || !data || !hora || !tema) {
      toast.error("Preencha todos os campos da sessão.");
      return;
    }
    addSessao({
      clienteId,
      data: new Date(`${data}T${hora}`).toISOString(),
      duracao: Number(fd.get("duracao") ?? 60),
      tema,
      status: "agendada",
    });
    setOpen(false);
    setFiltro("todas");
    toast.success("Sessão agendada!");
  }

  const mesLabel = cursor.toLocaleDateString("pt-BR", { month: "long", year: "numeric" });

  return (
    <AppShell
      title="Agenda"
      subtitle="Seu mês inteiro em cores: cada sessão pintada pelo plano do mentorado."
      action={
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button variant="secondary" className="rounded-full">
              <CalendarPlus className="mr-1 h-4 w-4" /> Nova sessão
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle className="font-display">Agendar sessão</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label>Cliente</Label>
                <Select name="clienteId">
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione o cliente" />
                  </SelectTrigger>
                  <SelectContent>
                    {clientes.map((c) => (
                      <SelectItem key={c.id} value={c.id}>
                        {c.nome}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  <Label htmlFor="data">Data</Label>
                  <Input id="data" name="data" type="date" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="hora">Horário</Label>
                  <Input id="hora" name="hora" type="time" defaultValue="09:00" />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="tema">Tema da sessão</Label>
                <Input id="tema" name="tema" placeholder="Ex: Revisão de metas do trimestre" maxLength={120} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="duracao">Duração (min)</Label>
                <Input id="duracao" name="duracao" type="number" min={15} max={240} defaultValue={60} />
              </div>
              <DialogFooter>
                <Button type="submit" className="w-full rounded-full">
                  Agendar
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      }
    >
      {/* Faixa de resumo colorida */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <SummaryTile label="Sessões no mês" value={resumoMes.total} tone="bg-plan-avancado-soft text-plan-avancado" />
        <SummaryTile label="Agendadas" value={resumoMes.agendadas} tone="bg-secondary text-secondary-foreground" />
        <SummaryTile
          label="Realizadas"
          value={resumoMes.realizadas}
          tone="bg-status-realizada-soft text-status-realizada"
        />
        <SummaryTile label="Horas de mentoria" value={`${resumoMes.horas}h`} tone="bg-plan-premium-soft text-plan-premium" />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.55fr_1fr]">
        {/* Calendário */}
        <Card className="overflow-hidden border-border/70 shadow-soft">
          <div className="surface-deep flex flex-wrap items-center justify-between gap-3 px-4 py-3">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 opacity-80" />
              <p className="font-display text-base font-semibold capitalize">{mesLabel}</p>
            </div>
            <div className="flex items-center gap-1">
              <Button
                size="icon"
                variant="ghost"
                className="h-8 w-8 rounded-full hover:bg-white/15"
                onClick={() => setCursor(new Date(cursor.getFullYear(), cursor.getMonth() - 1, 1))}
                aria-label="Mês anterior"
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <Button
                size="sm"
                variant="ghost"
                className="rounded-full hover:bg-white/15"
                onClick={() => {
                  setCursor(new Date(hoje.getFullYear(), hoje.getMonth(), 1));
                  setDiaSelecionado(dayKey(hoje));
                }}
              >
                Hoje
              </Button>
              <Button
                size="icon"
                variant="ghost"
                className="h-8 w-8 rounded-full hover:bg-white/15"
                onClick={() => setCursor(new Date(cursor.getFullYear(), cursor.getMonth() + 1, 1))}
                aria-label="Próximo mês"
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>

          <CardContent className="p-3 sm:p-4">
            <div className="mb-2 grid grid-cols-7 gap-1 text-center text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
              {WEEKDAYS.map((d) => (
                <span key={d}>{d}</span>
              ))}
            </div>
            <div className="grid grid-cols-7 gap-1">
              {celulas.map((d) => {
                const k = dayKey(d);
                const itens = porDia.get(k) ?? [];
                const foraDoMes = d.getMonth() !== cursor.getMonth();
                const isHoje = k === dayKey(hoje);
                const ativo = k === diaSelecionado;
                return (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setDiaSelecionado(ativo ? null : k)}
                    className={cn(
                      "flex min-h-[62px] flex-col items-start gap-1 rounded-xl border p-1.5 text-left transition sm:min-h-[86px]",
                      foraDoMes ? "border-transparent opacity-40" : "border-border/60 hover:border-primary/50",
                      itens.length > 0 && !foraDoMes && "bg-muted/50",
                      ativo && "border-primary bg-primary/10 ring-2 ring-primary/30",
                    )}
                  >
                    <span
                      className={cn(
                        "grid h-6 w-6 place-items-center rounded-full text-xs font-semibold",
                        isHoje ? "bg-today text-accent-foreground" : "text-muted-foreground",
                      )}
                    >
                      {d.getDate()}
                    </span>
                    <div className="flex w-full flex-wrap gap-0.5">
                      {itens.slice(0, 3).map((s) => {
                        const plano = clienteById(s.clienteId)?.plano ?? "Essencial";
                        return (
                          <span
                            key={s.id}
                            className={cn(
                              "h-1.5 w-full rounded-full sm:h-2",
                              planoStyle[plano].dot,
                              s.status === "cancelada" && "opacity-40",
                            )}
                          />
                        );
                      })}
                      {itens.length > 3 && (
                        <span className="text-[10px] font-medium text-muted-foreground">
                          +{itens.length - 3}
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Legenda */}
            <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-border/60 pt-3 text-xs text-muted-foreground">
              {(Object.keys(planoStyle) as Plano[]).map((p) => (
                <span key={p} className="flex items-center gap-1.5">
                  <span className={cn("h-2.5 w-2.5 rounded-full", planoStyle[p].dot)} /> {p}
                </span>
              ))}
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-today" /> Hoje
              </span>
            </div>
          </CardContent>
        </Card>

        {/* Lista lateral */}
        <div>
          <Tabs value={filtro} onValueChange={(v) => setFiltro(v as StatusSessao | "todas")}>
            <TabsList className="w-full">
              <TabsTrigger value="todas">Todas</TabsTrigger>
              <TabsTrigger value="agendada">Agendadas</TabsTrigger>
              <TabsTrigger value="realizada">Realizadas</TabsTrigger>
              <TabsTrigger value="cancelada">Canceladas</TabsTrigger>
            </TabsList>
          </Tabs>

          <div className="mt-4 flex items-center justify-between">
            <h2 className="font-display text-sm font-semibold capitalize">
              {diaSelecionado
                ? new Date(
                    Number(diaSelecionado.split("-")[0]),
                    Number(diaSelecionado.split("-")[1]),
                    Number(diaSelecionado.split("-")[2]),
                  ).toLocaleDateString("pt-BR", { weekday: "long", day: "2-digit", month: "long" })
                : `Sessões de ${mesLabel}`}
            </h2>
            {diaSelecionado && (
              <Button
                size="sm"
                variant="ghost"
                className="rounded-full text-xs text-muted-foreground"
                onClick={() => setDiaSelecionado(null)}
              >
                ver o mês
              </Button>
            )}
          </div>

          <div className="mt-3 space-y-2.5">
            {listaDoDia.map((s) => {
              const cliente = clienteById(s.clienteId);
              const plano = cliente?.plano ?? "Essencial";
              return (
                <Card key={s.id} className="overflow-hidden border-border/70">
                  <CardContent className="flex items-stretch gap-0 p-0">
                    <span className={cn("w-1.5 shrink-0", planoStyle[plano].bar)} />
                    <div className="flex flex-1 flex-wrap items-center gap-3 p-3">
                      <div className="grid h-11 w-14 shrink-0 place-items-center rounded-xl bg-muted text-sm font-semibold">
                        {new Date(s.data).toLocaleTimeString("pt-BR", {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold">{s.tema}</p>
                        <p className="truncate text-xs text-muted-foreground">
                          {cliente?.nome ?? "Cliente removido"} · <Clock className="inline h-3 w-3" />{" "}
                          {s.duracao}min
                        </p>
                        <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                          <span
                            className={cn(
                              "rounded-full px-2 py-0.5 text-[10px] font-semibold",
                              planoStyle[plano].chip,
                            )}
                          >
                            {plano}
                          </span>
                          <span
                            className={cn(
                              "rounded-full px-2 py-0.5 text-[10px] font-semibold",
                              statusStyle[s.status],
                            )}
                          >
                            {statusLabel[s.status]}
                          </span>
                        </div>
                        {s.notas && <p className="mt-1 text-xs text-muted-foreground">📝 {s.notas}</p>}
                      </div>
                      {s.status === "agendada" ? (
                        <div className="flex gap-1.5">
                          <Button
                            size="sm"
                            variant="outline"
                            className="rounded-full"
                            onClick={() => {
                              updateSessao(s.id, { status: "realizada" });
                              toast.success("Sessão marcada como realizada.");
                            }}
                          >
                            <Check className="h-4 w-4" />
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            className="rounded-full"
                            onClick={() => {
                              updateSessao(s.id, { status: "cancelada" });
                              toast("Sessão cancelada.");
                            }}
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        </div>
                      ) : (
                        <Button
                          size="sm"
                          variant="ghost"
                          className="rounded-full text-xs text-muted-foreground"
                          onClick={() => removeSessao(s.id)}
                        >
                          Remover
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              );
            })}
            {listaDoDia.length === 0 && (
              <p className="rounded-xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
                Nenhuma sessão nesta visão.
              </p>
            )}
          </div>
        </div>
      </div>
    </AppShell>
  );
}

function SummaryTile({
  label,
  value,
  tone,
}: {
  label: string;
  value: number | string;
  tone: string;
}) {
  return (
    <div className={cn("rounded-2xl px-4 py-3", tone)}>
      <p className="font-display text-2xl font-bold leading-none">{value}</p>
      <p className="mt-1 text-xs font-medium opacity-80">{label}</p>
    </div>
  );
}
