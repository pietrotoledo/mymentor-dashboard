import type { Database } from '../integrations/supabase/types';
import { montarResultado, type AnaliseDisc, type PontuacaoDisc } from './disc.ts';
import { validarRespostas } from './disc-motor.ts';

export type ConviteDisc = Database['public']['Tables']['disc_convites']['Row'];

function perfilValido(value: unknown): value is PontuacaoDisc {
  return !!value && typeof value === 'object' && ['D', 'I', 'S', 'C'].every(f => {
    const score = (value as Record<string, unknown>)[f];
    return typeof score === 'number' && Number.isFinite(score) && score >= 0 && score <= 100;
  });
}

export function conviteParaAnalise(convite: ConviteDisc): AnaliseDisc | null {
  if (convite.status !== 'respondido' || !convite.respondido_em || !perfilValido(convite.perfil_natural) || !perfilValido(convite.perfil_adaptado)) return null;
  try {
    const respostas = validarRespostas(convite.respostas);
    return {
      id: convite.id, clienteId: convite.cliente_id, data: convite.respondido_em,
      origem: 'Teste DISC por link', leituraConsultor: '',
      respostas: respostas.map(r => ({ questao: r.bloco, mais: r.mais!, menos: r.menos! })),
      resultado: montarResultado(convite.perfil_natural, convite.perfil_adaptado),
    };
  } catch { return null; }
}

// Cloud answers and results are authoritative; preserve browser notes without
// replacing a finalized result or duplicating its history entry.
export function mesclarAnalisesDisc(locais: AnaliseDisc[], recebidas: AnaliseDisc[]): AnaliseDisc[] {
  const porId = new Map(locais.map(a => [a.id, a]));
  for (const recebida of recebidas) {
    const local = porId.get(recebida.id);
    porId.set(recebida.id, { ...local, ...recebida, leituraConsultor: local?.leituraConsultor ?? '' });
  }
  return [...porId.values()].sort((a, b) => Date.parse(b.data) - Date.parse(a.data));
}
