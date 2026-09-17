import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowRight, Building2, Mail, Phone, Plus, Trash2, UserCheck } from "lucide-react";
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
import { ETAPAS, moeda, useMentoria, type EtapaLead } from "@/lib/mentoria-store";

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

const cor: Record<EtapaLead, string> = {
  novo: "bg-sky-500",
  contato: "bg-indigo-500",
  diagnostico: "bg-amber-500",
  proposta: "bg-orange-500",
  ganho: "bg-emerald-500",
  perdido: "bg-rose-500",
};

const origens = ["Indicação", "Instagram", "LinkedIn", "Google", "Evento", "Palestra"];

function CrmPage() {
  const { leads, addLead, updateLead, removeLead, converterLead } = useMentoria();
  const [open, setOpen] = useState(false);

  const emNegociacao = leads.filter((l) => !["ganho", "perdido"].includes(l.etapa));
  const pipeline = emNegociacao.reduce((s, l) => s + l.valorPotencial, 0);
  const ganhos = leads.filter((l) => l.etapa === "ganho");
  const fechados = ganhos.length + leads.filter((l) => l.etapa === "perdido").length;
  const conversao = fechados ? Math.round((ganhos.length / fechados) * 100) : 0;

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const nome = String(fd.get("nome") ?? "").trim();
    const email = String(fd.get("email") ?? "").trim();
    if (nome.length < 2 || !/^\S+@\S+\.\S+$/.test(email)) {
      toast.error("Informe nome e um e-mail válido.");
      return;
    }
    addLead({
      nome: nome.slice(0, 80),
      empresa: String(fd.get("empresa") ?? "").slice(0, 80),
      email: email.slice(0, 120),
      telefone: String(fd.get("telefone") ?? "").slice(0, 20),
      origem: String(fd.get("origem") ?? "Indicação"),
      etapa: String(fd.get("etapa") ?? "novo") as EtapaLead,
      valorPotencial: Number(fd.get("valor") ?? 1500),
      ultimoContato: new Date().toISOString().slice(0, 10),
      observacao: String(fd.get("observacao") ?? "").slice(0, 200),
    });
    setOpen(false);
    toast.success("Lead adicionado ao funil!");
  }

  return (
    <AppShell
      title="CRM da mentoria"
      subtitle="Funil comercial completo: do primeiro contato à conversão em mentorado."
      action={
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button variant="secondary" className="rounded-full">
              <Plus className="mr-1 h-4 w-4" /> Novo lead
            </Button>
          </DialogTrigger>
          <DialogContent className="max-h-[90vh] max-w-md overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="font-display">Adicionar lead</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="nome">Nome</Label>
                <Input id="nome" name="nome" maxLength={80} placeholder="Nome do contato" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="empresa">Empresa</Label>
                <Input id="empresa" name="empresa" maxLength={80} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">E-mail</Label>
                <Input id="email" name="email" type="email" maxLength={120} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="telefone">Telefone</Label>
                <Input id="telefone" name="telefone" maxLength={20} placeholder="(00) 00000-0000" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  <Label>Origem</Label>
                  <Select name="origem" defaultValue="Indicação">
                    <SelectTrigger>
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
                <div className="space-y-2">
                  <Label>Etapa</Label>
                  <Select name="etapa" defaultValue="novo">
                    <SelectTrigger>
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
              </div>
              <div className="space-y-2">
                <Label htmlFor="valor">Valor potencial mensal (R$)</Label>
                <Input id="valor" name="valor" type="number" min={0} defaultValue={1500} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="observacao">Observação</Label>
                <Textarea id="observacao" name="observacao" rows={2} maxLength={200} />
              </div>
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
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          { label: "Leads no funil", valor: String(emNegociacao.length) },
          { label: "Valor em negociação", valor: moeda(pipeline) },
          { label: "Taxa de conversão", valor: `${conversao}%` },
          { label: "Fechados ganhos", valor: String(ganhos.length) },
        ].map((k) => (
          <Card key={k.label} className="border-border/70 shadow-[var(--shadow-soft)]">
            <CardContent className="p-4">
              <p className="font-display text-xl font-semibold">{k.valor}</p>
              <p className="text-xs text-muted-foreground">{k.label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="mt-6 -mx-5 overflow-x-auto px-5 pb-2">
        <div className="flex min-w-max gap-3">
          {ETAPAS.map((etapa) => {
            const doStage = leads.filter((l) => l.etapa === etapa.id);
            const total = doStage.reduce((s, l) => s + l.valorPotencial, 0);
            return (
              <div key={etapa.id} className="w-[270px] shrink-0">
                <div className="mb-2 flex items-center gap-2">
                  <span className={`h-2 w-2 rounded-full ${cor[etapa.id]}`} />
                  <p className="text-sm font-semibold">{etapa.label}</p>
                  <Badge variant="secondary" className="ml-auto text-[10px]">
                    {doStage.length} · {moeda(total)}
                  </Badge>
                </div>
                <div className="space-y-2 rounded-xl bg-secondary/40 p-2">
                  {doStage.map((l) => (
                    <Card key={l.id} className="border-border/70">
                      <CardContent className="p-3">
                        <p className="truncate text-sm font-semibold">{l.nome}</p>
                        <p className="mt-0.5 flex items-center gap-1 truncate text-xs text-muted-foreground">
                          <Building2 className="h-3 w-3" /> {l.empresa || "—"}
                        </p>
                        <p className="mt-1 flex items-center gap-1 truncate text-[11px] text-muted-foreground">
                          <Mail className="h-3 w-3" /> {l.email}
                        </p>
                        <p className="flex items-center gap-1 truncate text-[11px] text-muted-foreground">
                          <Phone className="h-3 w-3" /> {l.telefone || "—"}
                        </p>
                        {l.observacao && (
                          <p className="mt-2 rounded-md bg-muted/60 p-2 text-[11px] text-muted-foreground">
                            {l.observacao}
                          </p>
                        )}
                        <div className="mt-2 flex items-center justify-between text-xs">
                          <span className="font-semibold text-primary">
                            {moeda(l.valorPotencial)}/mês
                          </span>
                          <span className="text-[11px] text-muted-foreground">{l.origem}</span>
                        </div>
                        <div className="mt-3 flex items-center gap-1.5">
                          <Select
                            value={l.etapa}
                            onValueChange={(v) => updateLead(l.id, { etapa: v as EtapaLead })}
                          >
                            <SelectTrigger className="h-8 flex-1 text-xs">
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
                          {l.etapa !== "ganho" && l.etapa !== "perdido" && (
                            <Button
                              size="sm"
                              variant="ghost"
                              className="h-8 px-2 text-primary"
                              title="Converter em cliente"
                              onClick={() => {
                                converterLead(l.id);
                                toast.success(`${l.nome} virou cliente!`);
                              }}
                            >
                              <UserCheck className="h-4 w-4" />
                            </Button>
                          )}
                          <Button
                            size="sm"
                            variant="ghost"
                            className="h-8 px-2 text-muted-foreground"
                            onClick={() => {
                              removeLead(l.id);
                              toast("Lead removido.");
                            }}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                  {doStage.length === 0 && (
                    <p className="p-5 text-center text-xs text-muted-foreground">
                      Sem leads nesta etapa
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <p className="mt-4 flex items-center gap-1.5 text-xs text-muted-foreground">
        <ArrowRight className="h-3.5 w-3.5" /> Use o seletor de etapa para mover o lead no funil ou o
        ícone de check para convertê-lo em cliente.
      </p>
    </AppShell>
  );
}
