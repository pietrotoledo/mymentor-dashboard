import { Copy, Link2, Loader2, MessageCircle, RefreshCw, FileChartColumn } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { conviteParaAnalise, type ConviteDisc } from '@/lib/disc-convites';

const linkDe = (token: string) => `${window.location.origin}/teste-disc/${token}`;

export function DiscConvites({ cliente, convites, carregando, atualizando, criando, erro, onAtualizar, onCriar, onAbrir }: {
  cliente: { id: string; nome: string; telefone?: string } | undefined;
  convites: ConviteDisc[];
  carregando: boolean; atualizando: boolean; criando: boolean; erro: boolean;
  onAtualizar: () => void;
  onCriar: () => Promise<ConviteDisc>;
  onAbrir: (convite: ConviteDisc) => void;
}) {
  const lista = cliente ? convites.filter(c => c.cliente_id === cliente.id) : convites;
  const respondidos = lista.filter(c => c.status === 'respondido').length;

  async function copiar(token: string) {
    try { await navigator.clipboard.writeText(linkDe(token)); toast.success('Link copiado.'); }
    catch { toast.error('Não foi possível copiar. Use o botão WhatsApp ou tente novamente.'); }
  }
  async function criar() {
    if (!cliente) return;
    try {
      const convite = await onCriar();
      toast.success('Teste criado e vinculado ao cliente.');
      await copiar(convite.token);
    } catch (e) { toast.error(e instanceof Error ? e.message : 'Não foi possível criar o link.'); }
  }
  function whatsapp(c: ConviteDisc) {
    const tel = (cliente?.telefone ?? '').replace(/\D/g, '');
    const msg = encodeURIComponent(`Olá, ${c.cliente_nome.split(' ')[0]}! Segue o seu teste de Perfil Comportamental DISC (cerca de 10 minutos): ${linkDe(c.token)}`);
    return `https://wa.me/${tel ? (tel.length <= 11 ? '55' + tel : tel) : ''}?text=${msg}`;
  }
  return (
    <section aria-label="Testes DISC enviados e recebidos" className="mt-6 rounded-lg border border-primary/40 bg-primary/5 p-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-lg font-semibold">Testes DISC enviados e recebidos</h2>
          <p className="mt-1 text-sm text-muted-foreground">As respostas ficam salvas no sistema e aparecem aqui automaticamente após o cliente concluir o teste.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" disabled={atualizando} onClick={onAtualizar}><RefreshCw className={atualizando ? 'animate-spin' : ''} /> Atualizar respostas</Button>
          <Button onClick={() => void criar()} disabled={!cliente || criando} className="h-11">
            {criando ? <Loader2 className="animate-spin" /> : <Link2 />} Gerar link do teste
          </Button>
        </div>
      </div>
      {!cliente && <p className="mt-3 text-sm text-muted-foreground">Selecione um cliente para enviar um novo teste. Os testes já enviados aparecem abaixo.</p>}
      {erro && <p role="alert" className="mt-3 text-sm text-destructive">Não foi possível atualizar os testes DISC. Os dados exibidos podem estar desatualizados. Clique em “Atualizar respostas” para tentar novamente.</p>}
      {carregando ? <p role="status" className="mt-4 text-sm">Consultando testes DISC…</p> : <>
        <p role="status" className="mt-4 text-sm">{respondidos} respondido(s) · {lista.filter(c => c.status === 'pendente').length} aguardando resposta</p>
        {lista.length === 0 && !erro && <p className="mt-2 text-sm text-muted-foreground">Nenhum teste enviado{cliente ? ' para este cliente' : ''}.</p>}
        <ul className="mt-4 space-y-3">
          {lista.map(c => {
            const completo = conviteParaAnalise(c) !== null;
            return <li key={c.id} className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-border bg-card p-4 text-sm">
              <div className="min-w-0">
                <p className="break-words font-semibold">{c.cliente_nome}</p>
                <p className="mt-1 text-xs text-muted-foreground">Enviado em {new Date(c.created_at).toLocaleString('pt-BR')}</p>
                <Badge variant={completo ? 'default' : 'secondary'} className="mt-2">
                  {completo ? `Respondido em ${new Date(c.respondido_em!).toLocaleString('pt-BR')}` : c.status === 'respondido' ? 'Resultado incompleto — atualize ou contate o suporte' : 'Aguardando resposta'}
                </Badge>
              </div>
              {completo ? <Button size="sm" onClick={() => onAbrir(c)}><FileChartColumn /> Ver resultado</Button> : c.status === 'pendente' ? <div className="flex flex-wrap gap-2">
                <Button size="sm" variant="outline" onClick={() => void copiar(c.token)}><Copy /> Copiar</Button>
                <Button size="sm" variant="outline" asChild><a href={whatsapp(c)} target="_blank" rel="noreferrer"><MessageCircle /> WhatsApp</a></Button>
              </div> : null}
            </li>;
          })}
        </ul>
      </>}
    </section>
  );
}
