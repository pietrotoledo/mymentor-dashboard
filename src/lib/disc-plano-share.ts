export const DOMINIO_EMAIL_DISC = "notify.crescimentodeverdade.com.br";
export const VERIFICACAO_EMAIL_DISC = { status: "pendente", conferidoEm: "2026-10-17T13:53:00Z" } as const;
export const VALIDADE_PLANO_DIAS = 30;
export function linkPlanoValido(link: { revoked: boolean; expires_at: string }, agora = Date.now()) {
  return !link.revoked && Number.isFinite(Date.parse(link.expires_at)) && Date.parse(link.expires_at) > agora;
}
export function planoAtualAprovado<T extends { versao: number; aprovado_em: string | null }>(planos: T[]) {
  return planos.filter(p => p.aprovado_em).sort((a, b) => b.versao - a.versao)[0] ?? null;
}