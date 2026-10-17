import type { Avaliacao } from "./disc-workspace";

export async function acessarDiscToken(token: string) {
  if (!/^[a-f0-9]{64}$/.test(token)) throw new Error("Link inválido.");
  const { supabaseAdmin: db } = await import("@/integrations/supabase/client.server");
  const { data: link, error } = await db.from("disc_acessos").select("avaliacao_id,owner_id,expires_at,revoked").eq("token", token).single();
  if (error || !link || link.revoked || Date.parse(link.expires_at) <= Date.now()) throw new Error("Link inválido, revogado ou expirado. Peça um novo link ao profissional.");
  const { data: avaliacao } = await db.from("disc_registros").select("*").eq("id", link.avaliacao_id).eq("owner_id", link.owner_id).eq("tipo", "avaliacao").single();
  if (!avaliacao) throw new Error("Avaliação indisponível.");
  const a = avaliacao.conteudo as unknown as Avaliacao;
  if (!a.instrumento.autorizado || a.instrumento.motor !== "guia-cv-v1") throw new Error("Aplicação aguardando configuração do instrumento.");
  return { db, avaliacao, link };
}