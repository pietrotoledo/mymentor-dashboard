import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import {
  DndContext,
  DragOverlay,
  MouseSensor,
  TouchSensor,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import { Clock, Mail, MessageCircle, Phone, Plus, Search, Trash2, UserCheck } from "lucide-react";
import { toast } from "sonner";
import { AppShell } from "@/components/AppShell";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button, buttonVariants } from "@/components/ui/button";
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
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { ETAPAS, moeda, useMentoria, type EtapaLead, type Lead } from "@/lib/mentoria-store";

export const Route = createFileRoute("/_authenticated/crm")({
  head: () => ({
    meta: [
      { title: "CRM — Funil de mentorados | Mentoria OS" },
      {
        name: "description",
        content:
          "Funil comercial da mentoria: leads por etapa, valor em negociação e conversão em cliente com um clique.",
      },
      { property: "og:title", content: "CRM — Funil de mentorados" },
      {
        property: "og:description",
        content: "Acompanhe leads, propostas e conversões da sua mentoria em um pipeline visual.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: CrmPage,
});

const COR: Record<EtapaLead, string> = {
  novo: "bg-etapa-novo",
  contato: "bg-etapa-contato",
  diagnostico: "bg-etapa-diagnostico",
  proposta: "bg-etapa-proposta",
  ganho: "bg-etapa-ganho",
  perdido: "bg-etapa-perdido",
};

const BORDA: Record<EtapaLead, string> = {
  novo: "border-etapa-novo",
  contato: "border-etapa-contato",
  diagnostico: "border-etapa-diagnostico",
  proposta: "border-etapa-proposta",
  ganho: "border-etapa-ganho",
  perdido: "border-etapa-perdido",
};

const ROTULO = Object.fromEntries(ETAPAS.map((e) => [e.id, e.label])) as Record<EtapaLead, string>;
const ABERTAS: EtapaLead[] = ["novo", "contato", "diagnostico", "proposta"];
const ORIGENS = ["Indicação", "Instagram", "LinkedIn", "Google", "Evento", "Palestra"];
// Leads abertos sem contato há mais dias que isto aparecem como parados.
const DIAS_PARADO = 7;

const moedaCurta = (v: number) =>
  v.toLocaleString("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 });

function hojeISO() {
  const d = new Date();
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 10);
}

function diasDesde(iso: string) {
  const [a, m, d] = (iso ?? "").split("-").map(Number);
  if (!a || !m || !d) return null;
  const hoje = new Date();
  hoje.setHours(0, 0, 0, 0);
  return Math.max(0, Math.round((+hoje - +new Date(a, m - 1, d)) / 86_400_000));
}

function textoUltimoContato(iso: string) {
  const n = diasDesde(iso);
  if (n === null) return "Sem contato registrado";
  if (n === 0) return "Contato hoje";
  return n === 1 ? "Contato há 1 dia" : `Contato há ${n} dias`;
}

function estaParado(l: Lead) {
  return ABERTAS.includes(l.etapa) && (diasDesde(l.ultimoContato) ?? Infinity) > DIAS_PARADO;
}

function linkWhatsApp(telefone: string) {
  const d = telefone.replace(/\D/g, "");
  if (d.length < 10) return null;
  return `https://wa.me/${d.startsWith("55") && d.length > 11 ? d : `55${d}`}`;
}

type CamposEditaveis = Pick<
  Lead,
  "nome" | "empresa" | "email" | "telefone" | "origem" | "valorPotencial" | "observacao"
>;

function lerCampos(fd: FormData): CamposEditaveis | null {
  const nome = String(fd.get("nome") ?? "").trim();
  const email = String(fd.get("email") ?? "").trim();
  if (nome.length < 2 || !/^\S+@\S+\.\S+$/.test(email)) {
    toast.error("Informe nome e um e-mail válido.");
    return null;
  }
  return {
    nome: nome.slice(0, 80),
    empresa: String(fd.get("empresa") ?? "")
      .trim()
      .slice(0, 80),
    email: email.slice(0, 120),
    telefone: String(fd.get("telefone") ?? "")
      .trim()
      .slice(0, 20),
    origem: String(fd.get("origem") ?? "Indicação"),
    valorPotencial: Math.max(0, Number(fd.get("valor")) || 0),
    observacao: String(fd.get("observacao") ?? "")
      .trim()
      .slice(0, 200),
  };
}

function CamposLead({
  prefixo,
  lead,
  origens,
  comEtapa = false,
}: {
  prefixo: string;
  lead?: Lead;
  origens: string[];
  comEtapa?: boolean;
}) {
  const id = (campo: string) => `${prefixo}-${campo}`;
  return (
    <>
      <div className="space-y-2">
        <Label htmlFor={id("nome")}>Nome</Label>
        <Input
          id={id("nome")}
          name="nome"
          maxLength={80}
          defaultValue={lead?.nome}
          placeholder="Nome do contato"
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor={id("empresa")}>Empresa</Label>
        <Input id={id("empresa")} name="empresa" maxLength={80} defaultValue={lead?.empresa} />
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor={id("email")}>E-mail</Label>
          <Input
            id={id("email")}
            name="email"
            type="email"
            maxLength={120}
            defaultValue={lead?.email}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor={id("telefone")}>Telefone</Label>
          <Input
            id={id("telefone")}
            name="telefone"
            type="tel"
            maxLength={20}
            defaultValue={lead?.telefone}
            placeholder="(00) 00000-0000"
          />
        </div>
      </div>
      <div className={cn("grid gap-3", comEtapa && "grid-cols-2")}>
        <div className="space-y-2">
          <Label htmlFor={id("origem")}>Origem</Label>
          <Select name="origem" defaultValue={lead?.origem ?? "Indicação"}>
            <SelectTrigger id={id("origem")}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {origens.map((o) => (
                <SelectItem key={o} value={o}>
                  {o}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        {comEtapa && (
          <div className="space-y-2">
            <Label htmlFor={id("etapa")}>Etapa</Label>
            <Select name="etapa" defaultValue="novo">
              <SelectTrigger id={id("etapa")}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {ETAPAS.map((e) => (
                  <SelectItem key={e.id} value={e.id}>
                    {e.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}
      </div>
      <div className="space-y-2">
        <Label htmlFor={id("valor")}>Valor potencial mensal (R$)</Label>
        <Input
          id={id("valor")}
          name="valor"
          type="number"
          min={0}
          defaultValue={lead?.valorPotencial ?? 1500}
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor={id("observacao")}>Observação</Label>
        <Textarea
          id={id("observacao")}
          name="observacao"
          rows={3}
          maxLength={200}
          defaultValue={lead?.observacao}
        />
      </div>
    </>
  );
}

function AtalhosContato({ lead, compacto = false }: { lead: Lead; compacto?: boolean }) {
  const whatsapp = linkWhatsApp(lead.telefone);
  const atalhos = [
    whatsapp && { href: whatsapp, rotulo: "WhatsApp", icone: MessageCircle, externo: true },
    lead.telefone && {
      href: `tel:${lead.telefone.replace(/[^\d+]/g, "")}`,
      rotulo: "Ligar",
      icone: Phone,
    },
    lead.email && { href: `mailto:${lead.email}`, rotulo: "E-mail", icone: Mail },
  ].filter(Boolean) as { href: string; rotulo: string; icone: typeof Mail; externo?: boolean }[];

  return atalhos.map((a) => (
    <a
      key={a.rotulo}
      href={a.href}
      {...(a.externo ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      aria-label={compacto ? `${a.rotulo}: ${lead.nome}` : undefined}
      title={compacto ? a.rotulo : undefined}
      className={cn(
        buttonVariants({ variant: compacto ? "ghost" : "outline", size: "sm" }),
        compacto ? "h-8 w-8 p-0 text-muted-foreground hover:text-foreground" : "rounded-full",
      )}
    >
      <a.icone className="h-4 w-4" aria-hidden="true" />
      {!compacto && a.rotulo}
    </a>
  ));
}

function CardLead({
  lead,
  onAbrir,
  arrastavel,
}: {
  lead: Lead;
  onAbrir?: (id: string) => void;
  arrastavel?: ReturnType<typeof useDraggable>;
}) {
  const parado = estaParado(lead);
  return (
    <div
      ref={arrastavel?.setNodeRef}
      {...arrastavel?.listeners}
      className={cn(
        "touch-manipulation rounded-lg border border-border/80 bg-card shadow-[0_1px_2px_oklch(0.24_0.03_260/0.06)]",
        arrastavel && "cursor-grab active:cursor-grabbing",
        arrastavel?.isDragging && "opacity-40",
      )}
    >
      <button
        type="button"
        onClick={() => onAbrir?.(lead.id)}
        className="block w-full rounded-t-lg px-3 pb-2 pt-3 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        <span className="flex items-start justify-between gap-2">
          <span className="truncate text-sm font-semibold">{lead.nome}</span>
          <span className="shrink-0 text-sm font-semibold tabular-nums text-primary">
            {moedaCurta(lead.valorPotencial)}
          </span>
        </span>
        <span className="mt-0.5 block truncate text-xs text-muted-foreground">
          {lead.empresa || "Sem empresa"}
        </span>
        {lead.observacao && (
          <span className="mt-2 line-clamp-2 block text-xs leading-relaxed text-muted-foreground">
            {lead.observacao}
          </span>
        )}
      </button>
      <div className="flex items-center gap-0.5 border-t border-border/60 py-1 pl-3 pr-1">
        <span
          className={cn(
            "mr-auto flex items-center gap-1 text-[11px]",
            parado ? "font-semibold text-etapa-perdido" : "text-muted-foreground",
          )}
        >
          {parado && <Clock className="h-3 w-3" aria-hidden="true" />}
          {textoUltimoContato(lead.ultimoContato)}
        </span>
        <AtalhosContato lead={lead} compacto />
      </div>
    </div>
  );
}

function CardArrastavel({ lead, onAbrir }: { lead: Lead; onAbrir: (id: string) => void }) {
  const arrastavel = useDraggable({ id: lead.id });
  return <CardLead lead={lead} onAbrir={onAbrir} arrastavel={arrastavel} />;
}

function Coluna({
  etapa,
  leads,
  total,
  filtrando,
  onAbrir,
}: {
  etapa: EtapaLead;
  leads: Lead[];
  total: number;
  filtrando: boolean;
  onAbrir: (id: string) => void;
}) {
  const { setNodeRef, isOver } = useDroppable({ id: etapa });
  return (
    <section
      ref={setNodeRef}
      aria-label={ROTULO[etapa]}
      className={cn(
        "flex w-[272px] shrink-0 snap-start flex-col rounded-xl border-t-[3px] bg-secondary/50 transition-colors",
        BORDA[etapa],
        isOver && "bg-secondary ring-2 ring-ring/40",
      )}
    >
      <header className="flex items-baseline justify-between gap-2 px-3 pb-2 pt-3">
        <h2 className="text-sm font-semibold">
          {ROTULO[etapa]}{" "}
          <span className="font-normal tabular-nums text-muted-foreground">{leads.length}</span>
        </h2>
        <span className="text-xs tabular-nums text-muted-foreground">{moedaCurta(total)}</span>
      </header>
      <div className="flex min-h-28 flex-1 flex-col gap-2 p-2 pt-0">
        {leads.map((l) => (
          <CardArrastavel key={l.id} lead={l} onAbrir={onAbrir} />
        ))}
        {leads.length === 0 && (
          <p className="m-auto px-4 py-6 text-center text-xs text-muted-foreground">
            {filtrando ? "Nenhum lead com esses filtros" : "Arraste um lead para cá"}
          </p>
        )}
      </div>
    </section>
  );
}

function CrmPage() {
  const { leads, addLead, updateLead, removeLead, converterLead } = useMentoria();
  const [novoAberto, setNovoAberto] = useState(false);
  const [selecionadoId, setSelecionadoId] = useState<string | null>(null);
  const [busca, setBusca] = useState("");
  const [origem, setOrigem] = useState("todas");
  const [soParados, setSoParados] = useState(false);
  const [arrastandoId, setArrastandoId] = useState<string | null>(null);
  const [conversao, setConversao] = useState<{ lead: Lead; oferecerSoMover: boolean } | null>(null);
  const [exclusao, setExclusao] = useState<Lead | null>(null);

  const sensores = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 250, tolerance: 8 } }),
  );

  const origens = useMemo(
    () => Array.from(new Set([...ORIGENS, ...leads.map((l) => l.origem).filter(Boolean)])),
    [leads],
  );

  const selecionado = leads.find((l) => l.id === selecionadoId) ?? null;
  const arrastando = leads.find((l) => l.id === arrastandoId) ?? null;

  const abertos = leads.filter((l) => ABERTAS.includes(l.etapa));
  const pipeline = abertos.reduce((s, l) => s + l.valorPotencial, 0);
  const ganhos = leads.filter((l) => l.etapa === "ganho");
  const fechados = ganhos.length + leads.filter((l) => l.etapa === "perdido").length;
  const taxaConversao = fechados ? Math.round((ganhos.length / fechados) * 100) : 0;
  const parados = abertos.filter(estaParado).length;
  const valorPorEtapa = ABERTAS.map((etapa) => ({
    etapa,
    valor: abertos.filter((l) => l.etapa === etapa).reduce((s, l) => s + l.valorPotencial, 0),
  }));

  const termo = busca.trim().toLowerCase();
  const filtrando = Boolean(termo) || origem !== "todas" || soParados;
  const visiveis = leads.filter(
    (l) =>
      (origem === "todas" || l.origem === origem) &&
      (!soParados || estaParado(l)) &&
      (!termo || [l.nome, l.empresa, l.email].some((c) => c?.toLowerCase().includes(termo))),
  );

  function moverPara(lead: Lead, destino: EtapaLead) {
    if (lead.etapa === destino) return;
    if (destino === "ganho") {
      setConversao({ lead, oferecerSoMover: true });
      return;
    }
    const anterior = lead.etapa;
    updateLead(lead.id, { etapa: destino });
    toast(`${lead.nome} foi para ${ROTULO[destino]}.`, {
      action: { label: "Desfazer", onClick: () => updateLead(lead.id, { etapa: anterior }) },
    });
  }

  function aoSoltar({ active, over }: DragEndEvent) {
    setArrastandoId(null);
    const lead = leads.find((l) => l.id === active.id);
    if (lead && over) moverPara(lead, over.id as EtapaLead);
  }

  function adicionar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const campos = lerCampos(fd);
    if (!campos) return;
    addLead({
      ...campos,
      etapa: String(fd.get("etapa") ?? "novo") as EtapaLead,
      ultimoContato: hojeISO(),
    });
    setNovoAberto(false);
    toast.success("Lead adicionado ao funil.");
  }

  function salvar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!selecionado) return;
    const campos = lerCampos(new FormData(e.currentTarget));
    if (!campos) return;
    updateLead(selecionado.id, campos);
    toast.success("Alterações salvas.");
  }

  function registrarContato(lead: Lead, data = hojeISO()) {
    updateLead(lead.id, { ultimoContato: data });
    toast.success(
      data === hojeISO() ? "Contato de hoje registrado." : "Data do contato atualizada.",
    );
  }

  function limparFiltros() {
    setBusca("");
    setOrigem("todas");
    setSoParados(false);
  }

  return (
    <AppShell
      title="CRM da mentoria"
      subtitle="Funil comercial completo: do primeiro contato à conversão em mentorado."
      action={
        <Dialog open={novoAberto} onOpenChange={setNovoAberto}>
          <DialogTrigger asChild>
            <Button variant="secondary" className="rounded-full">
              <Plus className="mr-1 h-4 w-4" /> Novo lead
            </Button>
          </DialogTrigger>
          <DialogContent className="max-h-[90vh] max-w-md overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="font-display">Adicionar lead</DialogTitle>
            </DialogHeader>
            <form onSubmit={adicionar} className="space-y-4">
              <CamposLead prefixo="novo" origens={origens} comEtapa />
              <DialogFooter>
                <Button type="submit" className="w-full rounded-full">
                  Adicionar ao funil
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      }
    >
      <section
        aria-labelledby="resumo-funil"
        className="rounded-2xl border border-border/70 bg-card p-4 shadow-[var(--shadow-soft)] sm:p-5"
      >
        <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
          <div>
            <h2 id="resumo-funil" className="text-sm text-muted-foreground">
              Em negociação
            </h2>
            <p className="font-display text-3xl font-semibold tabular-nums">{moeda(pipeline)}</p>
            <p className="text-sm text-muted-foreground">
              {abertos.length === 1 ? "1 lead aberto" : `${abertos.length} leads abertos`}
            </p>
          </div>
          <dl className="flex flex-wrap gap-x-8 gap-y-3">
            <div>
              <dt className="text-xs text-muted-foreground">Taxa de conversão</dt>
              <dd className="font-display text-xl font-semibold tabular-nums">{taxaConversao}%</dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Fechados ganhos</dt>
              <dd className="font-display text-xl font-semibold tabular-nums">{ganhos.length}</dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Sem contato há +{DIAS_PARADO} dias</dt>
              <dd
                className={cn(
                  "font-display text-xl font-semibold tabular-nums",
                  parados > 0 && "text-etapa-perdido",
                )}
              >
                {parados}
              </dd>
            </div>
          </dl>
        </div>

        <div
          role="img"
          aria-label={`Valor em negociação por etapa: ${valorPorEtapa
            .map((v) => `${ROTULO[v.etapa]} ${moedaCurta(v.valor)}`)
            .join(", ")}`}
          className="mt-5 flex h-3 gap-0.5 overflow-hidden rounded-full bg-muted"
        >
          {pipeline > 0 &&
            valorPorEtapa.map(
              (v) =>
                v.valor > 0 && (
                  <div
                    key={v.etapa}
                    className={COR[v.etapa]}
                    style={{ width: `${(v.valor / pipeline) * 100}%` }}
                  />
                ),
            )}
        </div>
        <ul className="mt-3 grid grid-cols-2 gap-x-6 gap-y-1.5 text-xs sm:grid-cols-4">
          {valorPorEtapa.map((v) => (
            <li key={v.etapa} className="flex items-center gap-2">
              <span className={cn("h-2.5 w-2.5 shrink-0 rounded-sm", COR[v.etapa])} />
              <span>{ROTULO[v.etapa]}</span>
              <span className="ml-auto tabular-nums text-muted-foreground">
                {moedaCurta(v.valor)}
              </span>
            </li>
          ))}
        </ul>
      </section>

      <div className="mt-6 flex flex-wrap items-center gap-2">
        <div className="relative min-w-[220px] flex-1 sm:max-w-sm">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            type="search"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            aria-label="Buscar lead"
            placeholder="Buscar por nome, empresa ou e-mail"
            className="pl-9"
          />
        </div>
        <Select value={origem} onValueChange={setOrigem}>
          <SelectTrigger className="w-[180px]" aria-label="Filtrar por origem">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="todas">Todas as origens</SelectItem>
            {origens.map((o) => (
              <SelectItem key={o} value={o}>
                {o}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Button
          type="button"
          variant={soParados ? "default" : "outline"}
          aria-pressed={soParados}
          onClick={() => setSoParados((v) => !v)}
        >
          <Clock className="h-4 w-4" aria-hidden="true" /> Só os parados
          <span className="tabular-nums opacity-70">{parados}</span>
        </Button>
        {filtrando && (
          <Button type="button" variant="ghost" onClick={limparFiltros}>
            Limpar filtros
          </Button>
        )}
      </div>

      <DndContext
        sensors={sensores}
        onDragStart={({ active }) => setArrastandoId(String(active.id))}
        onDragEnd={aoSoltar}
        onDragCancel={() => setArrastandoId(null)}
      >
        <div className="-mx-4 mt-4 snap-x snap-mandatory overflow-x-auto px-4 pb-3 sm:-mx-7 sm:snap-none sm:px-7">
          <div className="flex min-w-max items-stretch gap-3">
            {ETAPAS.map(({ id }) => {
              const daEtapa = visiveis.filter((l) => l.etapa === id);
              return (
                <Coluna
                  key={id}
                  etapa={id}
                  leads={daEtapa}
                  total={daEtapa.reduce((s, l) => s + l.valorPotencial, 0)}
                  filtrando={filtrando}
                  onAbrir={setSelecionadoId}
                />
              );
            })}
          </div>
        </div>
        <DragOverlay>
          {arrastando && (
            <div aria-hidden="true" className="rotate-[1.5deg] rounded-lg shadow-xl">
              <CardLead lead={arrastando} />
            </div>
          )}
        </DragOverlay>
      </DndContext>

      <p className="mt-2 text-sm text-muted-foreground">
        Arraste um card para mudar a etapa (no celular, toque e segure). Abra o lead para editar,
        registrar contato ou cadastrá-lo como cliente.
      </p>

      <Sheet
        open={Boolean(selecionado)}
        onOpenChange={(aberto) => !aberto && setSelecionadoId(null)}
      >
        <SheetContent className="w-full overflow-y-auto sm:max-w-md">
          {selecionado && (
            <>
              <SheetHeader className="pr-6 text-left">
                <SheetTitle className="font-display text-xl">{selecionado.nome}</SheetTitle>
                <SheetDescription>
                  {selecionado.empresa || "Sem empresa"}, veio por {selecionado.origem}
                </SheetDescription>
              </SheetHeader>

              <div className="mt-4 flex flex-wrap gap-2">
                <AtalhosContato lead={selecionado} />
              </div>

              <div className="mt-5 grid gap-4 rounded-xl bg-secondary/50 p-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="detalhe-etapa">Etapa</Label>
                  <Select
                    value={selecionado.etapa}
                    onValueChange={(v) => moverPara(selecionado, v as EtapaLead)}
                  >
                    <SelectTrigger id="detalhe-etapa" className="bg-card">
                      <span>
                        <span
                          className={cn(
                            "mr-2 inline-block h-2.5 w-2.5 rounded-sm",
                            COR[selecionado.etapa],
                          )}
                        />
                        <SelectValue />
                      </span>
                    </SelectTrigger>
                    <SelectContent>
                      {ETAPAS.map((e) => (
                        <SelectItem key={e.id} value={e.id}>
                          {e.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="detalhe-contato">Último contato</Label>
                  <Input
                    id="detalhe-contato"
                    type="date"
                    max={hojeISO()}
                    value={selecionado.ultimoContato}
                    onChange={(e) =>
                      e.target.value && registrarContato(selecionado, e.target.value)
                    }
                    className="bg-card"
                  />
                </div>
                <div className="flex items-center justify-between gap-3 sm:col-span-2">
                  <p
                    className={cn(
                      "text-sm",
                      estaParado(selecionado)
                        ? "font-semibold text-etapa-perdido"
                        : "text-muted-foreground",
                    )}
                  >
                    {textoUltimoContato(selecionado.ultimoContato)}
                  </p>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    className="bg-card"
                    onClick={() => registrarContato(selecionado)}
                  >
                    Registrar contato hoje
                  </Button>
                </div>
              </div>

              <form key={selecionado.id} onSubmit={salvar} className="mt-6 space-y-4">
                <CamposLead prefixo="editar" lead={selecionado} origens={origens} />
                <Button type="submit" className="w-full rounded-full">
                  Salvar alterações
                </Button>
              </form>

              <div className="mt-6 flex flex-wrap gap-2 border-t border-border pt-4">
                {ABERTAS.includes(selecionado.etapa) && (
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={() => setConversao({ lead: selecionado, oferecerSoMover: false })}
                  >
                    <UserCheck className="h-4 w-4" aria-hidden="true" /> Cadastrar como cliente
                  </Button>
                )}
                <Button
                  type="button"
                  variant="ghost"
                  className="text-destructive hover:text-destructive"
                  onClick={() => setExclusao(selecionado)}
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" /> Excluir lead
                </Button>
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>

      <AlertDialog
        open={Boolean(conversao)}
        onOpenChange={(aberto) => !aberto && setConversao(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Cadastrar {conversao?.lead.nome} como cliente?</AlertDialogTitle>
            <AlertDialogDescription>
              O lead vai para Ganho e entra na lista de clientes com{" "}
              {conversao && moeda(conversao.lead.valorPotencial)} por mês. O plano é definido pelo
              valor e pode ser ajustado depois em Clientes.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="gap-2">
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            {conversao?.oferecerSoMover && (
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  updateLead(conversao.lead.id, { etapa: "ganho" });
                  toast(`${conversao.lead.nome} foi para Ganho.`);
                  setConversao(null);
                }}
              >
                Só mover para Ganho
              </Button>
            )}
            <AlertDialogAction
              onClick={() => {
                if (!conversao) return;
                converterLead(conversao.lead.id);
                toast.success(`${conversao.lead.nome} agora é cliente.`);
              }}
            >
              Cadastrar cliente
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={Boolean(exclusao)} onOpenChange={(aberto) => !aberto && setExclusao(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir {exclusao?.nome}?</AlertDialogTitle>
            <AlertDialogDescription>
              O lead sai do funil com todas as anotações. Essa ação não pode ser desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              className={buttonVariants({ variant: "destructive" })}
              onClick={() => {
                if (!exclusao) return;
                removeLead(exclusao.id);
                setSelecionadoId(null);
                toast("Lead excluído.");
              }}
            >
              Excluir lead
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </AppShell>
  );
}
