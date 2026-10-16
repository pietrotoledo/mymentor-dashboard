import { useState } from "react";
import { ChevronLeft, ChevronRight, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { GRUPOS, LETRAS, type Letra, type Resposta } from "@/lib/disc-motor";

type Estado = Record<number, { mais?: Letra; menos?: Letra }>;

export function DiscQuestionario({ onConcluir, enviando, textoFinal = "Concluir teste" }: {
  onConcluir: (respostas: Resposta[]) => void; enviando?: boolean; textoFinal?: string;
}) {
  const [grupo, setGrupo] = useState(1);
  const [estado, setEstado] = useState<Estado>({});
  const atual = estado[grupo] ?? {};
  const total = GRUPOS.length;

  function marcar(tipo: "mais" | "menos", letra: Letra) {
    setEstado((e) => {
      const g = { ...(e[grupo] ?? {}) };
      const outro = tipo === "mais" ? "menos" : "mais";
      g[tipo] = letra;
      if (g[outro] === letra) delete g[outro];
      return { ...e, [grupo]: g };
    });
  }
  const pronto = !!atual.mais && !!atual.menos;

  function avancar() {
    if (!pronto) return;
    if (grupo < total) { setGrupo(grupo + 1); window.scrollTo({ top: 0, behavior: "smooth" }); return; }
    onConcluir(Array.from({ length: total }, (_, i) => ({ bloco: i + 1, mais: estado[i + 1]!.mais!, menos: estado[i + 1]!.menos! })));
  }

  return (
    <div>
      <div className="flex items-center justify-between text-sm">
        <span className="font-semibold">Grupo {grupo} de {total}</span>
        <span className="text-muted-foreground">{Math.round(((grupo - 1) / total) * 100)}%</span>
      </div>
      <Progress value={((grupo - 1) / total) * 100} className="mt-2" />
      <p className="mt-5 text-sm text-muted-foreground">Escolha a palavra que <strong className="text-foreground">mais</strong> combina com você e a que <strong className="text-foreground">menos</strong> combina.</p>
      <div className="mt-4 space-y-3">
        {GRUPOS[grupo - 1]!.map((texto, i) => {
          const l = LETRAS[i]!;
          return (
            <div key={l} className="grid items-center gap-3 rounded-lg border border-border bg-card p-4 sm:grid-cols-[1fr_auto_auto]">
              <p className="font-medium">{texto}</p>
              <Button type="button" variant={atual.mais === l ? "default" : "outline"} aria-pressed={atual.mais === l} onClick={() => marcar("mais", l)}>Mais</Button>
              <Button type="button" variant={atual.menos === l ? "secondary" : "outline"} aria-pressed={atual.menos === l} onClick={() => marcar("menos", l)}>Menos</Button>
            </div>
          );
        })}
      </div>
      <div className="mt-6 flex justify-between">
        <Button type="button" variant="outline" onClick={() => setGrupo(grupo - 1)} disabled={grupo === 1 || enviando}><ChevronLeft /> Voltar</Button>
        <Button type="button" onClick={avancar} disabled={!pronto || enviando}>
          {grupo === total ? <>{enviando ? "Enviando…" : textoFinal} <Send /></> : <>Avançar <ChevronRight /></>}
        </Button>
      </div>
    </div>
  );
}
