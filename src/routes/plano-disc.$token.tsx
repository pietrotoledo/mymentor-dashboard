import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useState } from "react";
import { Loader2, ShieldCheck } from "lucide-react";
import { consultarPlanoDiscPublico } from "@/lib/disc-plano-share.functions";
import { limitesDisc } from "@/lib/disc-workspace";

export const Route = createFileRoute("/plano-disc/$token")({
  ssr: false,
  head: () => ({ meta: [
    { title: "Seu plano de ação DISC — Crescimento de Verdade" },
    { name: "description", content: "Consulta individual do plano de ação aprovado pelo seu mentor." },
    { property: "og:title", content: "Plano de ação individual — Crescimento de Verdade" },
    { property: "og:description", content: "Acesso privado ao plano de desenvolvimento aprovado." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
    { name: "robots", content: "noindex, nofollow, noarchive" }, { name: "referrer", content: "no-referrer" },
  ] }),
  component: PlanoPage,
});
function Conteudo({ valor }: { valor: unknown }) {
  if (Array.isArray(valor)) return <ul className="mt-2 list-disc space-y-2 pl-5">{valor.map((v, i) => <li key={i}><Conteudo valor={v} /></li>)}</ul>;
  if (valor && typeof valor === "object") return <div className="space-y-5">{Object.entries(valor).map(([k, v]) => <div key={k}><h2 className="font-semibold capitalize">{k.replaceAll("_", " ")}</h2><Conteudo valor={v} /></div>)}</div>;
  return <p className="mt-1 whitespace-pre-wrap break-words text-muted-foreground">{valor == null ? "" : String(valor)}</p>;
}
function PlanoPage() {
  const { token } = Route.useParams();
  const consultar = useServerFn(consultarPlanoDiscPublico);
  const [dados, setDados] = useState<Awaited<ReturnType<typeof consultarPlanoDiscPublico>> | null>(null);
  const [erro, setErro] = useState(false);
  useEffect(() => { let ativo = true; consultar({ data: { token } }).then(r => { if (ativo) setDados(r); }).catch(() => { if (ativo) setErro(true); }); return () => { ativo = false; }; }, [token]);
  return <main className="min-h-screen bg-background px-5 py-10 sm:py-16"><div className="mx-auto max-w-3xl">
    <p className="font-semibold text-primary">Crescimento de Verdade</p><h1 className="mt-3 font-display text-3xl font-semibold">Seu plano de ação DISC</h1>
    {!dados && !erro && <Loader2 aria-label="Carregando plano" className="mt-8 animate-spin text-primary" />}
    {(erro || (dados && !dados.disponivel)) && <p role="alert" className="mt-8 text-muted-foreground">Este acesso está indisponível, expirou ou foi revogado. Peça um novo link ao seu mentor.</p>}
    {dados?.disponivel && <><p className="mt-4 text-lg">Olá, {dados.nome}.</p><p className="mt-2 flex items-center gap-2 text-sm text-muted-foreground"><ShieldCheck className="h-4 w-4" />Versão {dados.versao} · Aprovada em {dados.aprovadoEm ? new Date(dados.aprovadoEm).toLocaleDateString("pt-BR") : ""}</p><div className="mt-8 border-t border-border pt-8 text-sm leading-relaxed"><Conteudo valor={dados.plano} /></div><p className="mt-10 border-t border-border pt-5 text-xs leading-relaxed text-muted-foreground">{limitesDisc}</p></>}
  </div></main>;
}