import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import { useAuthSession } from './auth';
import { criarConviteDisc, listarConvitesDisc } from './disc-convites-admin.functions';

export function useDiscConvites() {
  const { session } = useAuthSession();
  const listar = useServerFn(listarConvitesDisc);
  const criar = useServerFn(criarConviteDisc);
  const client = useQueryClient();
  const queryKey = ['disc-convites', session?.user.id];
  const consulta = useQuery({
    queryKey, queryFn: () => listar(), enabled: Boolean(session),
    refetchInterval: 10000, refetchOnWindowFocus: 'always', refetchOnReconnect: 'always', retry: 1,
  });
  const criacao = useMutation({
    mutationFn: (data: { clienteId: string; nome: string }) => criar({ data }),
    onSuccess: () => client.invalidateQueries({ queryKey }),
  });
  return { consulta, criacao };
}
