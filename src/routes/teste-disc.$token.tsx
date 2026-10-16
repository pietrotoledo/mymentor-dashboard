import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useState } from "react";
import { CheckCircle2, Loader2 } from "lucide-react";
import { DiscQuestionario } from "@/components/DiscQuestionario";
import { DiscGraficos } from "@/components/DiscGraficos";
import { enviarRespostasDisc, obterConviteDisc } from "@/lib/disc-convite.functions";
import type { Perfil, Resposta } from "@/lib/disc-motor";

export const Route = createFileRoute("/teste-disc/$token")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Teste de Perfil Comportamental DISC — Crescimento de Verdade" },
      { name: "description", content: "Responda o teste DISC enviado pelo seu mentor Bruno Toledo." },
      { property: "og:title", content: "Teste DISC — Crescimento de Verdade" },
      { property: "og:description", content: "24 grupos de palavras, cerca de 10 minutos. Seu resultado vai direto para o seu mentor." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: TesteDisc,
});

function TesteDisc() {
  const { token } = Route.useParams();
  const obter = useServerFn(obterConviteDisc);
  const enviar = useServerFn(enviarRespostasDisc);
  const [estado, setEstado] = useState<"carregando" | "invalido" | "respondido" | "intro" | "teste" | "fim">("carregando");
  const [nome, setNome] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState("");
  const [perfis, setPerfis] = useState<{ natural: Perfil; adaptado: Perfil } | null>(null);

  useEffect(() => {
    obter({ data: { token } })
      .then((r) => {
        if (!r.encontrado) return setEstado("invalido");
        setNome(r.nome);
        setEstado(r.respondido ? "respondido" : "intro");
      })
      .catch(() => setEstado("invalido"));
  }, [token]);

  async function concluir(respostas: Resposta[]) {
    setEnviando(true); setErro("");
    try { setPerfis(await enviar({ data: { token, respostas } })); setEstado("fim"); }
    catch (e) { setErro(e instanceof Error ? e.message : "Falha ao enviar."); }
    finally { setEnviando(false); }
  }

  return (
    <main className="min-h-screen bg-background px-4 py-10">
      <div className="mx-auto max-w-2xl">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">Crescimento de Verdade</p>
        <h1 className="mt-2 font-display text-3xl font-semibold">Perfil Comportamental DISC</h1>
        <div className="mt-8">
          {estado === "carregando" && <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />}
          {estado === "invalido" && <p className="text-muted-foreground">Este link não é válido. Peça um novo link ao seu mentor.</p>}
          {estado === "respondido" && <p className="text-muted-foreground">Este teste já foi respondido. Obrigado! Seu mentor já recebeu o resultado.</p>}
          {estado === "intro" && (
            <div className="rounded-lg border border-border bg-card p-6">
              <p className="text-lg">Olá{nome ? `, ${nome}` : ""}!</p>
              <p className="mt-3 text-muted-foreground">São 24 grupos com 4 palavras cada. Em cada grupo, marque a que <strong className="text-foreground">mais</strong> combina com você e a que <strong className="text-foreground">menos</strong> combina. Responda pelo seu jeito espontâneo, sem pensar muito. Leva cerca de 10 minutos.</p>
              <button onClick={() => setEstado("teste")} className="mt-6 h-11 rounded-md bg-primary px-6 font-semibold text-primary-foreground hover:bg-primary/90">Começar o teste</button>
            </div>
          )}
          {estado === "teste" && <>
            <DiscQuestionario onConcluir={concluir} enviando={enviando} textoFinal="Enviar ao mentor" />
            {erro && <p role="alert" className="mt-4 text-sm text-destructive">{erro}</p>}
          </>}
          {estado === "fim" && perfis && (
            <div>
              <p className="flex items-center gap-2 font-semibold text-primary"><CheckCircle2 className="h-5 w-5" /> Respostas enviadas ao seu mentor.</p>
              <div className="mt-6"><DiscGraficos natural={perfis.natural} adaptado={perfis.adaptado} /></div>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
