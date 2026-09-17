import { createFileRoute } from "@tanstack/react-router";
import { CheckCircle2, Compass, Sparkles, Wrench } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  CANVAS,
  CHECKLIST,
  FASES,
  METODO,
  OITENTA_VINTE,
  RECOMENDACOES,
} from "@/lib/metodo";
import { useMentoria } from "@/lib/mentoria-store";

export const Route = createFileRoute("/_authenticated/metodo")({
  head: () => ({
    meta: [
      { title: "Método Crescimento de Verdade — Mentoria OS" },
      {
        name: "description",
        content:
          "As 5 fases do método Crescimento de Verdade: entregáveis, ferramentas e checklist para conduzir cada mentorado.",
      },
      { property: "og:title", content: "Método Crescimento de Verdade" },
      {
        property: "og:description",
        content: "Fases, entregáveis e ferramentas do método aplicado em cada mentoria.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: MetodoPage,
});

function MetodoPage() {
  const { clientes } = useMentoria();
  const ativos = clientes.filter((c) => c.status !== "concluido");

  return (
    <AppShell title={METODO.nome} subtitle={METODO.subtitulo}>
      <div className="grid gap-3 sm:grid-cols-3">
        {[
          { label: "Fases do método", valor: String(FASES.length) },
          { label: "Ferramentas", valor: String(FASES.reduce((a, f) => a + f.ferramentas.length, 0)) },
          { label: "Clientes em jornada", valor: String(ativos.length) },
        ].map((k) => (
          <Card key={k.label} className="border-border/70 shadow-[var(--shadow-soft)]">
            <CardContent className="p-4">
              <p className="text-xs text-muted-foreground">{k.label}</p>
              <p className="mt-1 font-display text-2xl font-semibold">{k.valor}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <h2 className="mt-8 font-display text-lg font-semibold">Fases</h2>
      <div className="mt-3 space-y-3">
        {FASES.map((f) => {
          const naFase = ativos.filter((c) => (c.fase ?? 1) === f.numero);
          return (
            <Card key={f.numero} className="border-border/70 shadow-[var(--shadow-soft)]">
              <CardContent className="p-5">
                <div className="flex items-start gap-3">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-primary/10 font-display text-sm font-bold text-primary">
                    {String(f.numero).padStart(2, "0")}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="font-display text-base font-semibold">{f.titulo}</p>
                    <p className="text-sm text-muted-foreground">{f.promessa}</p>
                  </div>
                  {naFase.length > 0 && (
                    <Badge variant="secondary">{naFase.length} cliente(s)</Badge>
                  )}
                </div>

                <p className="mt-3 text-sm text-muted-foreground">{f.descricao}</p>
                <p className="mt-2 text-xs font-medium text-primary">{f.virada}</p>

                <Accordion type="single" collapsible className="mt-3">
                  <AccordionItem value="entregaveis" className="border-border/70">
                    <AccordionTrigger className="text-sm">
                      <span className="flex items-center gap-2">
                        <Sparkles className="h-4 w-4" /> Entregáveis
                      </span>
                    </AccordionTrigger>
                    <AccordionContent>
                      <ul className="space-y-1.5">
                        {f.entregaveis.map((e) => (
                          <li key={e} className="flex gap-2 text-sm text-muted-foreground">
                            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                            {e}
                          </li>
                        ))}
                      </ul>
                    </AccordionContent>
                  </AccordionItem>
                  <AccordionItem value="ferramentas" className="border-b-0">
                    <AccordionTrigger className="text-sm">
                      <span className="flex items-center gap-2">
                        <Wrench className="h-4 w-4" /> Ferramentas
                      </span>
                    </AccordionTrigger>
                    <AccordionContent>
                      <div className="space-y-3">
                        {f.ferramentas.map((t) => (
                          <div key={t.nome} className="rounded-lg bg-secondary/60 p-3">
                            <p className="text-sm font-semibold">{t.nome}</p>
                            <p className="mt-1 text-xs text-muted-foreground">
                              <span className="font-medium text-foreground">Para que: </span>
                              {t.paraQue}
                            </p>
                            <p className="mt-1 text-xs text-muted-foreground">
                              <span className="font-medium text-foreground">Como usar: </span>
                              {t.comoUsar}
                            </p>
                          </div>
                        ))}
                      </div>
                    </AccordionContent>
                  </AccordionItem>
                </Accordion>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="mt-8 grid gap-3 md:grid-cols-2">
        <Card className="border-border/70 shadow-[var(--shadow-soft)]">
          <CardContent className="p-5">
            <h2 className="font-display text-lg font-semibold">Checklist prático</h2>
            <ul className="mt-3 space-y-2">
              {CHECKLIST.map((c) => (
                <li key={c} className="flex gap-2 text-sm text-muted-foreground">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                  {c}
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        <Card className="border-border/70 shadow-[var(--shadow-soft)]">
          <CardContent className="p-5">
            <h2 className="font-display text-lg font-semibold">80/20 do método</h2>
            <ul className="mt-3 space-y-2">
              {OITENTA_VINTE.map((c) => (
                <li key={c} className="flex gap-2 text-sm text-muted-foreground">
                  <Compass className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                  {c}
                </li>
              ))}
            </ul>
            <h3 className="mt-5 font-display text-sm font-semibold">Recomendações</h3>
            <ul className="mt-2 space-y-2">
              {RECOMENDACOES.map((c) => (
                <li key={c} className="text-sm text-muted-foreground">
                  • {c}
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </div>

      <h2 className="mt-8 font-display text-lg font-semibold">Canvas do método</h2>
      <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {CANVAS.map((b) => (
          <Card key={b.titulo} className="border-border/70 shadow-[var(--shadow-soft)]">
            <CardContent className="p-4">
              <p className="font-display text-sm font-semibold">{b.titulo}</p>
              <p className="mt-1 text-sm text-muted-foreground">{b.texto}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <p className="mt-8 text-center text-xs text-muted-foreground">
        Método {METODO.nome} · criado por {METODO.criadoPor}
      </p>
    </AppShell>
  );
}
