import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { BrainCircuit, Mail, Phone, Search, Trash2, UserPlus } from "lucide-react";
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
import { Textarea } from "@/components/ui/textarea";
import { moeda, useMentoria, type Plano, type StatusCliente } from "@/lib/mentoria-store";
import { FASES } from "@/lib/metodo";

export const Route = createFileRoute("/_authenticated/clientes")({
  head: () => ({
    meta: [
      { title: "Clientes — Mentoria OS" },
      {
        name: "description",
        content: "Cadastre mentorados, acompanhe objetivos, planos e status de cada jornada.",
      },
      { property: "og:title", content: "Clientes — Mentoria OS" },
      {
        property: "og:description",
        content: "Cadastro completo dos seus mentorados com objetivo, plano e histórico.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ClientesPage,
});

const planos: Plano[] = ["Essencial", "Avançado", "Premium"];
const valorPadrao: Record<Plano, number> = { Essencial: 890, Avançado: 1500, Premium: 2400 };
const statusLabel: Record<StatusCliente, string> = {
  ativo: "Ativo",
  pausado: "Pausado",
  concluido: "Concluído",
};

function ClientesPage() {
  const { clientes, sessoes, addCliente, updateCliente, removeCliente } = useMentoria();
  const [busca, setBusca] = useState("");
  const [open, setOpen] = useState(false);

  const lista = clientes.filter((c) =>
    `${c.nome} ${c.email} ${c.objetivo}`.toLowerCase().includes(busca.toLowerCase()),
  );

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const nome = String(fd.get("nome") ?? "").trim();
    const email = String(fd.get("email") ?? "").trim();
    const plano = (String(fd.get("plano") ?? "Essencial") || "Essencial") as Plano;
    if (nome.length < 2 || !/^\S+@\S+\.\S+$/.test(email)) {
      toast.error("Informe nome e um e-mail válido.");
      return;
    }
    addCliente({
      nome: nome.slice(0, 80),
      email: email.slice(0, 120),
      telefone: String(fd.get("telefone") ?? "").slice(0, 20),
      objetivo: String(fd.get("objetivo") ?? "").slice(0, 200),
      plano,
      valorMensal: Number(fd.get("valor") ?? valorPadrao[plano]),
      status: "ativo",
      inicio: new Date().toISOString().slice(0, 10),
      sessoesContratadas: Number(fd.get("sessoes") ?? 8),
    });
    setOpen(false);
    toast.success("Cliente cadastrado!");
  }

  return (
    <AppShell
      title="Clientes"
      subtitle="Cadastro dos seus mentorados: objetivo, plano contratado e evolução das sessões."
      action={
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button variant="secondary" className="rounded-full">
              <UserPlus className="mr-1 h-4 w-4" /> Novo cliente
            </Button>
          </DialogTrigger>
          <DialogContent className="max-h-[90vh] max-w-md overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="font-display">Cadastrar cliente</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="nome">Nome</Label>
                <Input id="nome" name="nome" placeholder="Nome completo" maxLength={80} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">E-mail</Label>
                <Input id="email" name="email" type="email" placeholder="email@exemplo.com" maxLength={120} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="telefone">Telefone</Label>
                <Input id="telefone" name="telefone" placeholder="(00) 00000-0000" maxLength={20} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="objetivo">Objetivo da mentoria</Label>
                <Textarea id="objetivo" name="objetivo" rows={2} maxLength={200} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  <Label>Plano</Label>
                  <Select name="plano" defaultValue="Essencial">
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {planos.map((p) => (
                        <SelectItem key={p} value={p}>
                          {p}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="valor">Valor mensal (R$)</Label>
                  <Input id="valor" name="valor" type="number" min={0} defaultValue={890} />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="sessoes">Sessões contratadas</Label>
                <Input id="sessoes" name="sessoes" type="number" min={1} max={60} defaultValue={8} />
              </div>
              <DialogFooter>
                <Button type="submit" className="w-full rounded-full">
                  Cadastrar
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      }
    >
      <div className="relative">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
          placeholder="Buscar por nome, e-mail ou objetivo"
          className="pl-9"
        />
      </div>

      <div className="mt-5 grid gap-3 md:grid-cols-2">
        {lista.map((c) => {
          const feitas = sessoes.filter(
            (s) => s.clienteId === c.id && s.status === "realizada",
          ).length;
          const pct = Math.min(100, Math.round((feitas / c.sessoesContratadas) * 100));
          return (
            <Card key={c.id} className="border-border/70 shadow-[var(--shadow-soft)]">
              <CardContent className="p-4">
                <div className="flex items-start gap-3">
                  <div className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-primary/10 text-sm font-semibold text-primary">
                    {c.nome
                      .split(" ")
                      .map((n) => n[0])
                      .slice(0, 2)
                      .join("")}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-display text-base font-semibold">{c.nome}</p>
                    <p className="truncate text-xs text-muted-foreground">{c.objetivo}</p>
                  </div>
                  <Badge variant={c.status === "ativo" ? "default" : "secondary"}>
                    {statusLabel[c.status]}
                  </Badge>
                </div>

                <div className="mt-3 space-y-1 text-xs text-muted-foreground">
                  <p className="flex items-center gap-1.5">
                    <Mail className="h-3.5 w-3.5" /> {c.email}
                  </p>
                  <p className="flex items-center gap-1.5">
                    <Phone className="h-3.5 w-3.5" /> {c.telefone || "—"}
                  </p>
                </div>

                <div className="mt-4">
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>
                      {feitas}/{c.sessoesContratadas} sessões
                    </span>
                    <span>
                      {c.plano} · {moeda(c.valorMensal)}/mês
                    </span>
                  </div>
                  <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-secondary">
                    <div className="h-full rounded-full bg-primary" style={{ width: `${pct}%` }} />
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <Button asChild variant="outline" size="sm">
                    <Link to="/disc">
                      <BrainCircuit className="h-4 w-4" /> DISC
                    </Link>
                  </Button>
                  <Select
                    value={c.status}
                    onValueChange={(v) => updateCliente(c.id, { status: v as StatusCliente })}
                  >
                    <SelectTrigger className="h-8 w-[130px] text-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="ativo">Ativo</SelectItem>
                      <SelectItem value="pausado">Pausado</SelectItem>
                      <SelectItem value="concluido">Concluído</SelectItem>
                    </SelectContent>
                  </Select>
                  <Select
                    value={String(c.fase ?? 1)}
                    onValueChange={(v) => updateCliente(c.id, { fase: Number(v) })}
                  >
                    <SelectTrigger className="h-8 w-[190px] text-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {FASES.map((f) => (
                        <SelectItem key={f.numero} value={String(f.numero)}>
                          Fase {f.numero} · {f.titulo}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="ml-auto text-muted-foreground"
                    onClick={() => {
                      removeCliente(c.id);
                      toast("Cliente removido.");
                    }}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          );
        })}
        {lista.length === 0 && (
          <p className="rounded-xl border border-dashed border-border p-10 text-center text-sm text-muted-foreground md:col-span-2">
            Nenhum cliente encontrado.
          </p>
        )}
      </div>
    </AppShell>
  );
}
