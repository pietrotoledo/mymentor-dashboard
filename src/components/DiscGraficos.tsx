import { FATORES_DISC, type PontuacaoDisc } from "@/lib/disc";

function Grafico({ titulo, sub, p }: { titulo: string; sub: string; p: PontuacaoDisc }) {
  return (
    <div className="rounded-lg border border-border bg-card p-5">
      <p className="font-display text-lg font-semibold">{titulo}</p>
      <p className="text-xs text-muted-foreground">{sub}</p>
      <div className="mt-5 flex h-48 items-end justify-around gap-3">
        {FATORES_DISC.map((f) => (
          <div key={f.id} className="flex h-full flex-1 flex-col items-center justify-end">
            <span className="mb-1 text-xs font-semibold">{Math.round(p[f.id])}</span>
            <div className={`w-full max-w-12 rounded-t-md ${f.classe}`} style={{ height: `${Math.max(2, p[f.id])}%` }} />
            <span className="mt-2 font-display font-bold">{f.id}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function DiscGraficos({ natural, adaptado }: { natural: PontuacaoDisc; adaptado: PontuacaoDisc }) {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <Grafico titulo="Essência" sub="Perfil natural — seu jeito espontâneo" p={natural} />
      <Grafico titulo="Postura" sub="Perfil adaptado — como você se ajusta ao ambiente" p={adaptado} />
    </div>
  );
}
