import { createServerFn } from '@tanstack/react-start';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { z } from 'zod';
import type { ConviteDisc } from './disc-convites';

export const listarConvitesDisc = createServerFn({ method: 'POST' })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { autorizarDisc } = await import('./disc-workspace.server');
    await autorizarDisc(context.supabase, context.userId);
    const convites: ConviteDisc[] = [];
    const tamanho = 200;
    for (let inicio = 0; ; inicio += tamanho) {
      const { data, error } = await context.supabase.from('disc_convites').select('*')
        .eq('owner_id', context.userId).order('created_at', { ascending: false }).order('id')
        .range(inicio, inicio + tamanho - 1);
      if (error) throw new Error('Não foi possível consultar os testes DISC. Tente atualizar novamente.');
      convites.push(...(data ?? []));
      if (!data || data.length < tamanho) return convites;
    }
  });

export const criarConviteDisc = createServerFn({ method: 'POST' })
  .middleware([requireSupabaseAuth])
  .validator((input: unknown) => z.object({ clienteId: z.string().trim().min(1).max(80), nome: z.string().trim().min(1).max(120) }).parse(input))
  .handler(async ({ data, context }) => {
    const { autorizarDisc } = await import('./disc-workspace.server');
    await autorizarDisc(context.supabase, context.userId);
    const token = Array.from(crypto.getRandomValues(new Uint8Array(32)), b => b.toString(16).padStart(2, '0')).join('');
    const { data: convite, error } = await context.supabase.from('disc_convites').insert({
      owner_id: context.userId, cliente_id: data.clienteId, cliente_nome: data.nome, token,
    }).select('*').single();
    if (error || !convite) throw new Error('Não foi possível criar o link do teste. Tente novamente.');
    return convite;
  });
