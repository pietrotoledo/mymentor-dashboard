import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { CalendarPlus, Check, Clock, X } from "lucide-react";
import { toast } from "sonner";
import { AppShell } from "@/components/AppShell";
import { Badge } from "@/components/ui/badge";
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
import { useMentoria, type Sessao, type StatusSessao } from "@/lib/mentoria-store";

export const Route = createFileRoute("/agenda")({
  head: () => ({
    meta: [
      { title: "Agenda de sessões — Mentoria OS" },
      {
        name: "description",
        content: "Agende, confirme e cancele as sessões de mentoria dos seus clientes.",
      },
      { property: "og:title", content: "Agenda de sessões — Mentoria OS" },
      {
        property: "og:description",
        content: "Organize as sessões da sua mentoria por dia, cliente e tema.",
      },
    ],
  }),
  component: AgendaPage,
});

const statusLabel: Record<StatusSessao, string> = {
  agendada: "Agendada",
  realizada: "Realizada",
  cancelada: "Cancelada",
};

function AgendaPage() {
  const { sessoes, clientes, clienteById, addSessao, updateSessao, removeSessao } = useMentoria();
  const [filtro, setFiltro] = useState<StatusSessao | "todas">("agendada");
  const [open, setOpen] = useState(false);

  const lista = useMemo(() => {
    const arr = filtro === "todas" ? sessoes : sessoes.filter((s) => s.status === filtro);
    return [...arr].sort((a, b) => +new Date(b.data) - +new Date(a.data));
  }, [sessoes, filtro]);

  const grupos = useMemo(() => {
    const map = new Map<string, Sessao[]>();
    for (const s of lista) {
      const dia = new Date(s.data).toLocaleDateString("pt-BR", {
        weekday: "long",
        day: "2-digit",
        month: "long",
      });
      map.set(dia, [...(map.get(dia) ?? []), s]);
    }
    return [...map.entries()];
  }, [lista]);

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
    setFiltro("agendada");
    toast.success("Sessão agendada!");
  }

  return (
    <AppShell
      title="Agenda"
      subtitle="Todas as suas sessões organizadas por dia. Confirme, cancele ou agende um novo encontro."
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
      <Tabs value={filtro} onValueChange={(v) => setFiltro(v as StatusSessao | "todas")}>
        <TabsList className="w-full md:w-auto">
          <TabsTrigger value="agendada">Agendadas</TabsTrigger>
          <TabsTrigger value="realizada">Realizadas</TabsTrigger>
          <TabsTrigger value="cancelada">Canceladas</TabsTrigger>
          <TabsTrigger value="todas">Todas</TabsTrigger>
        </TabsList>
      </Tabs>

      <div className="mt-6 space-y-7">
        {grupos.map(([dia, itens]) => (
          <section key={dia}>
            <h2 className="mb-3 font-display text-sm font-semibold uppercase tracking-wide text-muted-foreground">
              {dia}
            </h2>
            <div className="space-y-3">
              {itens.map((s) => (
                <Card key={s.id} className="border-border/70">
                  <CardContent className="flex flex-wrap items-center gap-3 p-4">
                    <div className="grid h-11 w-14 shrink-0 place-items-center rounded-xl bg-secondary text-sm font-semibold text-secondary-foreground">
                      {new Date(s.data).toLocaleTimeString("pt-BR", {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold">{s.tema}</p>
                      <p className="truncate text-xs text-muted-foreground">
                        {clienteById(s.clienteId)?.nome ?? "Cliente removido"} ·{" "}
                        <Clock className="inline h-3 w-3" /> {s.duracao}min
                      </p>
                      {s.notas && <p className="mt-1 text-xs text-muted-foreground">📝 {s.notas}</p>}
                    </div>
                    <Badge
                      variant={
                        s.status === "realizada"
                          ? "default"
                          : s.status === "cancelada"
                            ? "destructive"
                            : "secondary"
                      }
                    >
                      {statusLabel[s.status]}
                    </Badge>
                    {s.status === "agendada" && (
                      <div className="flex gap-2">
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
                    )}
                    {s.status !== "agendada" && (
                      <Button
                        size="sm"
                        variant="ghost"
                        className="rounded-full text-muted-foreground"
                        onClick={() => removeSessao(s.id)}
                      >
                        Remover
                      </Button>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          </section>
        ))}
        {grupos.length === 0 && (
          <p className="rounded-xl border border-dashed border-border p-10 text-center text-sm text-muted-foreground">
            Nenhuma sessão nesta visão.
          </p>
        )}
      </div>
    </AppShell>
  );
}
