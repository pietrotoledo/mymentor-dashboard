import { useEffect, useState } from "react";
import { Copy, Link2, Loader2, MessageCircle, Download } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { montarResultado, type AnaliseDisc, type PontuacaoDisc, type RespostaDisc } from "@/lib/disc";

interface Convite {
  id: string; token: string; status: string; created_at: string; respondido_em: string | null;
  perfil_natural: unknown; perfil_adaptado: unknown; respostas: unknown;
}

const linkDe = (token: string) => `${window.location.origin}/teste-disc/${token}`;

export function DiscConvites({ cliente, analises, onImportar }: {
  cliente: { id: string; nome: string; telefone?: string } | undefined;
  analises: AnaliseDisc[];
  onImportar: (a: AnaliseDisc) => void;
}) {
  const [convites, setConvites] = useState<Convite[]>([]);
  const [criando, setCriando] = useState(false);

  async function carregar() {
    if (!cliente) return setConvites([]);
    const { data, error } = await supabase.from("disc_convites")
      .select("id, token, status, created_at, respondido_em, perfil_natural, perfil_adaptado, respostas")
      .eq("cliente_id", cliente.id).order("created_at", { ascending: false });
    if (!error) setConvites(data ?? []);
  }
  useEffect(() => { void carregar(); }, [cliente?.id]);

  // Respostas novas entram sozinhas no histórico do cliente.
  useEffect(() => {
    for (const c of convites) {
      if (c.status !== "respondido" || analises.some((a) => a.id === c.id) || !cliente) continue;
      const respostas = (Array.isArray(c.respostas) ? c.respostas : []) as Array<{ bloco: number; mais: string; menos: string }>;
      onImportar({
        id: c.id, clienteId: cliente.id, data: c.respondido_em ?? c.created_at, origem: "Teste DISC por link",
        respostas: respostas.map((r): RespostaDisc => ({ questao: r.bloco, mais: r.mais, menos: r.menos })),
        leituraConsultor: "",
        resultado: montarResultado(c.perfil_natural as PontuacaoDisc, c.perfil_adaptado as PontuacaoDisc),
      });
      toast.success(`Resultado DISC de ${cliente.nome} recebido e salvo no histórico.`);
    }
  }, [convites, analises]);

  async function criar() {
    if (!cliente) return;
    setCriando(true);
    const bytes = crypto.getRandomValues(new Uint8Array(32));
    const token = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
    const { error } = await supabase.from("disc_convites").insert({ token, cliente_id: cliente.id, cliente_nome: cliente.nome });
    setCriando(false);
    if (error) { toast.error("Não foi possível criar o link."); return; }
    await navigator.clipboard?.writeText(linkDe(token)).catch(() => {});
    toast.success("Link criado e copiado. Envie ao cliente.");
    void carregar();
  }

  const whatsapp = (token: string) => {
    const tel = (cliente?.telefone ?? "").replace(/\D/g, "");
    const msg = encodeURIComponent(`Olá, ${cliente?.nome.split(" ")[0]}! Segue o seu teste de Perfil Comportamental DISC (cerca de 10 minutos): ${linkDe(token)}`);
    return `https://wa.me/${tel ? (tel.length <= 11 ? "55" + tel : tel) : ""}?text=${msg}`;
  };

  return (
    <div className="mt-6 rounded-lg border border-primary/40 bg-primary/5 p-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="font-display text-lg font-semibold">Enviar teste DISC por link</p>
          <p className="mt-1 text-xs text-muted-foreground">O cliente responde pelo celular, sem login. O resultado chega aqui e entra no histórico automaticamente.</p>
        </div>
        <Button onClick={criar} disabled={!cliente || criando} className="h-11">
          {criando ? <Loader2 className="animate-spin" /> : <Link2 />} Gerar link do teste
        </Button>
      </div>
      {!cliente && <p className="mt-2 text-xs text-muted-foreground">Selecione o cliente primeiro.</p>}
      {convites.length > 0 && (
        <ul className="mt-4 space-y-2">
          {convites.map((c) => (
            <li key={c.id} className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-border bg-card px-3 py-2 text-sm">
              <span>
                Enviado em {new Date(c.created_at).toLocaleDateString("pt-BR")}{" "}
                <Badge variant={c.status === "respondido" ? "default" : "secondary"} className="ml-1">
                  {c.status === "respondido" ? `Respondido ${new Date(c.respondido_em!).toLocaleDateString("pt-BR")}` : "Aguardando resposta"}
                </Badge>
              </span>
              {c.status === "pendente" ? (
                <span className="flex gap-2">
                  <Button size="sm" variant="outline" onClick={() => navigator.clipboard.writeText(linkDe(c.token)).then(() => toast.success("Link copiado."))}><Copy /> Copiar</Button>
                  <Button size="sm" variant="outline" asChild><a href={whatsapp(c.token)} target="_blank" rel="noreferrer"><MessageCircle /> WhatsApp</a></Button>
                  <Button size="sm" variant="ghost" onClick={() => void carregar()}><Download /> Verificar</Button>
                </span>
              ) : <span className="text-xs text-muted-foreground">No histórico</span>}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
