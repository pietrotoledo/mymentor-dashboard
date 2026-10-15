import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import {
  BrainCircuit,
  Mail,
  Phone,
  Search,
  UserPlus,
  Building2,
  Pencil,
  X,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import { AppShell } from "@/components/AppShell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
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
import {
  moeda,
  useMentoria,
  type Cliente,
  type Plano,
  type StatusCliente,
} from "@/lib/mentoria-store";
import { correspondeBusca, numerosCadastroValidos } from "@/lib/clientes-search";
import { FASES } from "@/lib/metodo";

export const Route = createFileRoute("/_authenticated/clientes")({
  validateSearch: (
    search: Record<string, unknown>,
  ): { q?: string | undefined; cliente?: string | undefined } => ({
    q: typeof search["q"] === "string" ? search["q"] : undefined,
    cliente: typeof search["cliente"] === "string" ? search["cliente"] : undefined,
  }),
  head: () => ({
    meta: [
      { title: "Clientes — Crescimento de Verdade" },
      { name: "description", content: "Encontre clientes e acompanhe sua mentoria." },
      { property: "og:title", content: "Clientes — Crescimento de Verdade" },
      { property: "og:description", content: "Encontre clientes e acompanhe sua mentoria." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ClientesPage,
});

const planos: Plano[] = ["Essencial", "Avançado", "Premium"];
const statusLabel: Record<StatusCliente, string> = {
  ativo: "Ativo",
  pausado: "Pausado",
  concluido: "Concluído",
};

function ClientesPage() {
  const { clientes, sessoes, addCliente, updateCliente } = useMentoria();
  const search = Route.useSearch();
  const navigate = useNavigate();
  const [busca, setBusca] = useState(search.q ?? "");
  const [status, setStatus] = useState("todos");
  const [planoFiltro, setPlanoFiltro] = useState("todos");
  const [ordem, setOrdem] = useState("nome");
  const [formOpen, setFormOpen] = useState(false);
  const [editando, setEditando] = useState<Cliente | null>(null);
  const [detalheId, setDetalheId] = useState<string | null>(search.cliente ?? null);
  const detalhe = clientes.find((c) => c.id === detalheId);
  const ultimoFoco = useRef<HTMLElement | null>(null);
  function lembrarFoco() {
    ultimoFoco.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
  }
  function restaurarFoco(event: Event) {
    event.preventDefault();
    if (formOpen) return;
    const destino = ultimoFoco.current?.isConnected
      ? ultimoFoco.current
      : document.getElementById("busca-clientes");
    destino?.focus();
  }
  useEffect(() => {
    setBusca(search.q ?? "");
    if (search.q !== undefined) {
      setStatus("todos");
      setPlanoFiltro("todos");
    }
  }, [search.q]);
  useEffect(() => {
    setDetalheId(search.cliente ?? null);
  }, [search.cliente]);

  const lista = clientes
    .filter(
      (c) =>
        correspondeBusca(c, busca) &&
        (status === "todos" || c.status === status) &&
        (planoFiltro === "todos" || c.plano === planoFiltro),
    )
    .sort((a, b) =>
      ordem === "inicio"
        ? b.inicio.localeCompare(a.inicio) || a.nome.localeCompare(b.nome, "pt-BR")
        : a.nome.localeCompare(b.nome, "pt-BR"),
    );
  const filtrado = Boolean(busca.trim()) || status !== "todos" || planoFiltro !== "todos";

  function limpar() {
    setBusca("");
    setStatus("todos");
    setPlanoFiltro("todos");
    setOrdem("nome");
    void navigate({ to: "/clientes", search: { q: undefined, cliente: undefined }, replace: true });
  }
  function abrirFormulario(cliente: Cliente | null) {
    lembrarFoco();
    setEditando(cliente);
    setFormOpen(true);
  }
  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const nome = String(fd.get("nome") ?? "").trim();
    const email = String(fd.get("email") ?? "").trim();
    const plano = String(fd.get("plano") ?? "Essencial") as Plano;
    const valorMensal = Number(fd.get("valor"));
    const sessoesContratadas = Number(fd.get("sessoes"));
    if (nome.length < 2 || !/^\S+@\S+\.\S+$/.test(email)) {
      toast.error("Informe nome e e-mail válido.");
      return;
    }
    if (
      !planos.includes(plano) ||
      !numerosCadastroValidos(valorMensal, sessoesContratadas) ||
      String(fd.get("valor") ?? "").trim() === ""
    ) {
      toast.error("Informe um valor a partir de zero e entre 1 e 60 sessões inteiras.");
      return;
    }
    const campos = {
      nome: nome.slice(0, 80),
      email: email.slice(0, 120),
      telefone: String(fd.get("telefone") ?? "")
        .trim()
        .slice(0, 20),
      empresa: String(fd.get("empresa") ?? "")
        .trim()
        .slice(0, 120),
      objetivo: String(fd.get("objetivo") ?? "")
        .trim()
        .slice(0, 200),
      plano,
      valorMensal,
      sessoesContratadas,
    };
    if (editando) updateCliente(editando.id, campos);
    else addCliente({ ...campos, status: "ativo", inicio: new Date().toISOString().slice(0, 10) });
    setFormOpen(false);
    toast.success(editando ? "Cadastro atualizado." : "Cliente cadastrado.");
  }
  function mudarStatus(c: Cliente, valor: string) {
    updateCliente(c.id, { status: valor as StatusCliente });
    toast.success(`${c.nome}: ${statusLabel[valor as StatusCliente]}.`, {
      description:
        valor === "concluido"
          ? "Cadastro e histórico preservados. Você pode reativar o acompanhamento."
          : "Alteração salva.",
    });
  }

  return (
    <AppShell
      title="Clientes"
      subtitle="Encontre quem você precisa e acompanhe cada jornada de mentoria."
      action={
        <Button className="min-h-11 gap-2" onClick={() => abrirFormulario(null)}>
          <UserPlus className="h-5 w-5" />
          Cadastrar cliente
        </Button>
      }
    >
      <section
        aria-label="Pesquisa e filtros de clientes"
        className="rounded-2xl border border-border bg-card p-5 shadow-[var(--shadow-soft)]"
      >
        <Label htmlFor="busca-clientes" className="text-base font-semibold">
          Quem você está procurando?
        </Label>
        <div className="relative mt-2">
          <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
          <Input
            id="busca-clientes"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            placeholder="Nome, empresa, e-mail, telefone ou objetivo"
            className="h-12 pl-11 pr-12 text-base"
          />
          {busca && (
            <button
              type="button"
              aria-label="Limpar pesquisa"
              className="absolute right-0 top-0 grid h-12 w-12 place-items-center rounded-md focus-visible:outline-2 focus-visible:outline-primary"
              onClick={() => {
                setBusca("");
                void navigate({ to: "/clientes", search: { q: undefined }, replace: true });
              }}
            >
              <X className="h-5 w-5" />
            </button>
          )}
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <div className="space-y-2">
            <Label htmlFor="filtro-status">Status do acompanhamento</Label>
            <Select value={status} onValueChange={setStatus}>
              <SelectTrigger id="filtro-status" className="h-11">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="todos">Todos os status</SelectItem>
                {Object.entries(statusLabel).map(([v, l]) => (
                  <SelectItem key={v} value={v}>
                    {l}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="filtro-plano">Plano contratado</Label>
            <Select value={planoFiltro} onValueChange={setPlanoFiltro}>
              <SelectTrigger id="filtro-plano" className="h-11">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="todos">Todos os planos</SelectItem>
                {planos.map((p) => (
                  <SelectItem key={p} value={p}>
                    {p}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="ordem-clientes">Ordenar por</Label>
            <Select value={ordem} onValueChange={setOrdem}>
              <SelectTrigger id="ordem-clientes" className="h-11">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="nome">Nome: A a Z</SelectItem>
                <SelectItem value="inicio">Início mais recente</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
          <p role="status" aria-live="polite" className="text-sm text-muted-foreground">
            {lista.length} de {clientes.length} {clientes.length === 1 ? "cliente" : "clientes"}
            {filtrado ? " encontrados" : " cadastrados"}
          </p>
          {(filtrado || ordem !== "nome") && (
            <Button variant="ghost" className="min-h-11" onClick={limpar}>
              Limpar pesquisa e filtros
            </Button>
          )}
        </div>
      </section>

      <div className="mt-6 grid gap-5 xl:grid-cols-2">
        {lista.map((c) => {
          const feitas = sessoes.filter(
            (s) => s.clienteId === c.id && s.status === "realizada",
          ).length;
          const pct =
            c.sessoesContratadas > 0
              ? Math.min(100, Math.round((feitas / c.sessoesContratadas) * 100))
              : 0;
          return (
            <Card key={c.id} className="border-border shadow-[var(--shadow-soft)]">
              <CardContent className="p-5">
                <div className="flex items-start gap-3">
                  <div
                    aria-hidden="true"
                    className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-primary/10 text-base font-semibold text-primary"
                  >
                    {c.nome
                      .split(/\s+/)
                      .map((n) => n[0])
                      .slice(0, 2)
                      .join("")}
                  </div>
                  <div className="min-w-0 flex-1">
                    <h2 className="font-display text-xl font-semibold break-words">{c.nome}</h2>
                    {c.empresa && (
                      <p className="mt-1 flex items-start gap-2 text-sm text-muted-foreground">
                        <Building2 className="mt-0.5 h-4 w-4 shrink-0" />
                        {c.empresa}
                      </p>
                    )}
                  </div>
                  <Badge variant={c.status === "ativo" ? "default" : "secondary"}>
                    {statusLabel[c.status]}
                  </Badge>
                </div>
                <p className="mt-4 line-clamp-2 text-base text-muted-foreground">
                  {c.objetivo || "Objetivo ainda não informado."}
                </p>
                <div className="mt-4 space-y-2 text-sm">
                  <a
                    href={`mailto:${c.email}`}
                    className="flex min-h-11 items-center gap-2 break-all underline-offset-4 hover:underline"
                  >
                    <Mail className="h-4 w-4 shrink-0 text-muted-foreground" />
                    {c.email}
                  </a>
                  {c.telefone ? (
                    <a
                      href={`tel:${c.telefone.replace(/[^+\d]/g, "")}`}
                      className="flex min-h-11 items-center gap-2 underline-offset-4 hover:underline"
                    >
                      <Phone className="h-4 w-4 text-muted-foreground" />
                      {c.telefone}
                    </a>
                  ) : (
                    <p className="text-muted-foreground">Telefone não informado</p>
                  )}
                </div>
                <div className="mt-4 border-t border-border pt-4">
                  <div className="flex flex-wrap justify-between gap-2 text-sm">
                    <span>
                      {feitas} de {c.sessoesContratadas} sessões realizadas
                    </span>
                    <span className="font-medium">
                      {c.plano} · {moeda(c.valorMensal)}/mês
                    </span>
                  </div>
                  <div
                    role="progressbar"
                    aria-label={`Sessões realizadas de ${c.nome}`}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={pct}
                    className="mt-2 h-2 overflow-hidden rounded-full bg-secondary"
                  >
                    <div className="h-full rounded-full bg-primary" style={{ width: `${pct}%` }} />
                  </div>
                </div>
                <div className="mt-5 grid gap-3 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor={`status-${c.id}`}>Status</Label>
                    <Select value={c.status} onValueChange={(v) => mudarStatus(c, v)}>
                      <SelectTrigger id={`status-${c.id}`} className="h-11">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {Object.entries(statusLabel).map(([v, l]) => (
                          <SelectItem key={v} value={v}>
                            {l}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor={`fase-${c.id}`}>Fase da mentoria</Label>
                    <Select
                      value={String(c.fase ?? 1)}
                      onValueChange={(v) => {
                        updateCliente(c.id, { fase: Number(v) });
                        toast.success(`Fase de ${c.nome} atualizada.`);
                      }}
                    >
                      <SelectTrigger id={`fase-${c.id}`} className="h-11">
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
                  </div>
                </div>
                <div className="mt-5 flex flex-wrap gap-2">
                  <Button
                    variant="outline"
                    className="min-h-11"
                    onClick={() => {
                      lembrarFoco();
                      setDetalheId(c.id);
                    }}
                  >
                    Ver detalhes
                  </Button>
                  <Button
                    variant="outline"
                    className="min-h-11 gap-2"
                    onClick={() => abrirFormulario(c)}
                  >
                    <Pencil className="h-4 w-4" />
                    Editar cadastro
                  </Button>
                  <Button asChild variant="ghost" className="min-h-11 gap-2">
                    <Link to="/disc" search={{ cliente: c.id }}>
                      <BrainCircuit className="h-4 w-4" />
                      Abrir DISC
                    </Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          );
        })}
        {lista.length === 0 && (
          <div className="rounded-2xl border border-dashed border-border bg-card p-8 text-center xl:col-span-2">
            <Users className="mx-auto mb-3 h-8 w-8 text-muted-foreground" />
            <h2 className="text-xl font-semibold">
              {clientes.length
                ? "Nenhum cliente corresponde à pesquisa"
                : "Cadastre seu primeiro cliente"}
            </h2>
            <p className="mt-2 text-base text-muted-foreground">
              {clientes.length
                ? "Tente parte do nome, telefone ou limpe os filtros para ver todos."
                : "Guarde os contatos e acompanhe planos e sessões em um só lugar."}
            </p>
            <Button
              variant="outline"
              className="mt-5 min-h-11"
              onClick={clientes.length ? limpar : () => abrirFormulario(null)}
            >
              {clientes.length ? "Ver todos os clientes" : "Cadastrar cliente"}
            </Button>
          </div>
        )}
      </div>

      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent
          onCloseAutoFocus={restaurarFoco}
          className="max-h-[90vh] max-w-xl overflow-y-auto"
        >
          <DialogHeader>
            <DialogTitle className="font-display text-2xl">
              {editando ? "Editar cadastro" : "Cadastrar cliente"}
            </DialogTitle>
            <DialogDescription>
              Nome, e-mail, plano, valor mensal e sessões são obrigatórios.
            </DialogDescription>
          </DialogHeader>
          <form key={editando?.id ?? "novo"} onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="nome">Nome completo</Label>
              <Input
                autoFocus
                id="nome"
                name="nome"
                required
                minLength={2}
                maxLength={80}
                defaultValue={editando?.nome ?? ""}
                className="h-11"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="empresa">Empresa (opcional)</Label>
              <Input
                id="empresa"
                name="empresa"
                maxLength={120}
                defaultValue={editando?.empresa ?? ""}
                className="h-11"
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="email">E-mail</Label>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  required
                  maxLength={120}
                  defaultValue={editando?.email ?? ""}
                  className="h-11"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="telefone">Telefone (opcional)</Label>
                <Input
                  id="telefone"
                  name="telefone"
                  type="tel"
                  maxLength={20}
                  defaultValue={editando?.telefone ?? ""}
                  className="h-11"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="objetivo">Objetivo da mentoria (opcional)</Label>
              <Textarea
                id="objetivo"
                name="objetivo"
                rows={3}
                maxLength={200}
                defaultValue={editando?.objetivo ?? ""}
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="plano">Plano contratado</Label>
                <Select name="plano" defaultValue={editando?.plano ?? "Essencial"}>
                  <SelectTrigger id="plano" className="h-11">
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
                <Label htmlFor="valor">Valor mensal acordado (R$)</Label>
                <Input
                  id="valor"
                  name="valor"
                  type="number"
                  required
                  min={0}
                  step="0.01"
                  defaultValue={editando?.valorMensal ?? 890}
                  className="h-11"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="sessoes">Sessões contratadas (1 a 60)</Label>
              <Input
                id="sessoes"
                name="sessoes"
                type="number"
                required
                min={1}
                max={60}
                step={1}
                defaultValue={editando?.sessoesContratadas ?? 8}
                className="h-11"
              />
            </div>
            <DialogFooter className="gap-2">
              <Button
                type="button"
                variant="outline"
                className="min-h-11"
                onClick={() => setFormOpen(false)}
              >
                Cancelar
              </Button>
              <Button type="submit" className="min-h-11">
                {editando ? "Salvar alterações" : "Cadastrar cliente"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
      <Dialog
        open={Boolean(detalhe)}
        onOpenChange={(open) => {
          if (!open) {
            setDetalheId(null);
            if (search.cliente)
              void navigate({ to: "/clientes", search: { q: search.q }, replace: true });
          }
        }}
      >
        <DialogContent
          onCloseAutoFocus={restaurarFoco}
          className="max-h-[90vh] max-w-xl overflow-y-auto"
        >
          <DialogHeader>
            <DialogTitle className="break-words text-2xl">{detalhe?.nome}</DialogTitle>
            <DialogDescription>Cadastro e acompanhamento da mentoria.</DialogDescription>
          </DialogHeader>
          {detalhe && (
            <>
              <dl className="space-y-4 text-base">
                {[
                  ["Empresa", detalhe.empresa || "Não informada"],
                  ["E-mail", detalhe.email],
                  ["Telefone", detalhe.telefone || "Não informado"],
                  ["Objetivo", detalhe.objetivo || "Não informado"],
                  ["Plano", `${detalhe.plano} · ${moeda(detalhe.valorMensal)}/mês`],
                  ["Acompanhamento", statusLabel[detalhe.status]],
                  ["Início", detalhe.inicio.split("-").reverse().join("/")],
                ].map(([label, value]) => (
                  <div key={label}>
                    <dt className="text-sm font-semibold text-muted-foreground">{label}</dt>
                    <dd className="mt-1 break-words whitespace-pre-wrap">{value}</dd>
                  </div>
                ))}
              </dl>
              <p className="rounded-lg bg-secondary p-3 text-sm text-muted-foreground">
                Para encerrar o acompanhamento, altere o status para Concluído. O cadastro e o
                histórico ficam preservados.
              </p>
              <DialogFooter>
                <Button
                  className="min-h-11 gap-2"
                  onClick={() => {
                    setDetalheId(null);
                    abrirFormulario(detalhe);
                  }}
                >
                  <Pencil className="h-4 w-4" />
                  Editar cadastro
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </AppShell>
  );
}
