import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Mail, ShieldCheck, Ban, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { aprovarCompartilhamentoPlano, consultarCompartilhamentoPlano, enviarPlanoDiscEmail, revogarCompartilhamentoPlano } from "@/lib/disc-plano-share.functions";
import { DOMINIO_EMAIL_DISC, VERIFICACAO_EMAIL_DISC } from "@/lib/disc-plano-share";

export function DiscPlanoCompartilhar({ clienteId, nome, email, planoId, versao }: { clienteId: string; nome: string; email: string; planoId: string; versao: number }) {
  const aprovar = useServerFn(aprovarCompartilhamentoPlano);
  const consultar = useServerFn(consultarCompartilhamentoPlano);
  const enviar = useServerFn(enviarPlanoDiscEmail);
  const revogar = useServerFn(revogarCompartilhamentoPlano);
  const [destinatario, setDestinatario] = useState(email);
  const [confirmado, setConfirmado] = useState(false);
  const [ocupado, setOcupado] = useState(false);
  const [acesso, setAcesso] = useState<{ destinatario: string; expires_at: string; revoked: boolean } | null>(null);
  const [resultado, setResultado] = useState("");
  const [erro, setErro] = useState("");
  async function atualizar() { const r = await consultar({ data: { clienteId } }); setAcesso(r.acesso); }
  useEffect(() => { setDestinatario(email); setConfirmado(false); setResultado(""); setErro(""); void atualizar().catch(() => setErro("Não foi possível consultar o acesso.")); }, [clienteId, planoId, email]);

  async function compartilhar() {
    setOcupado(true); setErro(""); setResultado("");
    try {
      await aprovar({ data: { clienteId, planoId, nome, email: destinatario, confirmado: true } });
      await atualizar();
      const r = await enviar({ data: { clienteId } });
      const mensagens = { enviado: "E-mail aceito para envio ao mentorado.", dominio_pendente: "Plano aprovado e acesso preparado. O envio aguarda a verificação do domínio em Mais → E-mails.", suprimido: "Este destinatário não pode receber e-mails do aplicativo. Nenhum e-mail foi enviado.", desativado: "O envio de e-mails está desativado. Confira Mais → E-mails.", limite: "Limite de envio atingido. Aguarde antes de tentar novamente." };
      setResultado(r.status === "limite" ? `Aguarde ${r.aguardar ?? 60} segundos antes de tentar novamente.` : mensagens[r.status]);
      if (r.status === "enviado") toast.success(mensagens.enviado);
    } catch (e) { setErro(e instanceof Error ? e.message : "Não foi possível enviar o plano."); }
    finally { setOcupado(false); }
  }
  async function cancelar() {
    setOcupado(true);
    try { await revogar({ data: { clienteId } }); await atualizar(); setResultado("Acesso revogado. O link anterior não abre mais o plano."); }
    catch { setErro("Não foi possível revogar o acesso."); }
    finally { setOcupado(false); }
  }
  return <section className="mt-6 border-t border-border pt-5">
    <h3 className="flex items-center gap-2 font-semibold"><Mail className="h-4 w-4 text-primary" />Enviar plano ao mentorado</h3>
    <p className="mt-2 break-all text-xs text-muted-foreground">Domínio: {DOMINIO_EMAIL_DISC} · Verificação pendente</p>
    <p className="mt-1 text-xs text-muted-foreground">Última conferência: {new Date(VERIFICACAO_EMAIL_DISC.conferidoEm).toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo" })}. Consulte o status atualizado em Mais → E-mails.</p>
    <div className="mt-4 max-w-lg space-y-3">
      <Label htmlFor="email-plano-disc">E-mail de {nome}</Label>
      <Input id="email-plano-disc" type="email" value={destinatario} onChange={e => { setDestinatario(e.target.value); setConfirmado(false); }} />
      <div className="flex items-start gap-2"><Checkbox id="aprovar-plano-disc" className="mt-1 size-4 shrink-0" checked={confirmado} onCheckedChange={v => setConfirmado(v === true)} /><Label htmlFor="aprovar-plano-disc" className="text-sm leading-relaxed">Revisei e aprovo a versão {versao} e confirmo que este e-mail pertence ao mentorado.</Label></div>
      <p className="flex items-start gap-2 text-xs text-muted-foreground"><ShieldCheck className="h-4 w-4 shrink-0" />Link individual com validade de 30 dias; exibe somente a versão mais recente aprovada.</p>
      <div className="flex flex-wrap gap-2"><Button disabled={ocupado || !confirmado || !destinatario} onClick={() => void compartilhar()}>{ocupado ? <Loader2 className="animate-spin" /> : <Mail />}Aprovar e enviar por e-mail</Button>
      {acesso && !acesso.revoked && <Button variant="outline" disabled={ocupado} onClick={() => void cancelar()}><Ban />Revogar acesso</Button>}</div>
      {acesso && <p className="break-all text-xs text-muted-foreground">{acesso.revoked ? "Acesso revogado" : `Acesso preparado para ${acesso.destinatario} até ${new Date(acesso.expires_at).toLocaleDateString("pt-BR")}`}</p>}
      {resultado && <p role="status" className="text-sm text-muted-foreground">{resultado}</p>}
      {erro && <p role="alert" className="text-sm text-destructive">{erro}</p>}
    </div>
  </section>;
}