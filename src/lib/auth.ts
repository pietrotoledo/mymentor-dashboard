import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import type { Session } from "@supabase/supabase-js";

export type Resultado = { ok: true } | { ok: false; erro: string };

export function useAuthSession() {
  const [session, setSession] = useState<Session | null>(null);
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    let ativo = true;

    const { data } = supabase.auth.onAuthStateChange((_evento, novaSessao) => {
      if (!ativo) return;
      setSession(novaSessao);
      setCarregando(false);
    });

    supabase.auth
      .getSession()
      .then(({ data }) => {
        if (!ativo) return;
        setSession(data.session);
        setCarregando(false);
      })
      .catch(() => {
        if (ativo) setCarregando(false);
      });

    return () => {
      ativo = false;
      data.subscription.unsubscribe();
    };
  }, []);

  return { session, carregando };
}

export async function entrar(email: string, senha: string): Promise<Resultado> {
  const { error } = await supabase.auth.signInWithPassword({ email, password: senha });
  return error ? { ok: false, erro: error.message } : { ok: true };
}

export async function criarConta(email: string, senha: string): Promise<Resultado> {
  const { error } = await supabase.auth.signUp({
    email,
    password: senha,
    options: { emailRedirectTo: window.location.origin },
  });
  return error ? { ok: false, erro: error.message } : { ok: true };
}

export async function entrarComGoogle(): Promise<Resultado> {
  const { lovable } = await import("@/integrations/lovable/index");
  const resultado = await lovable.auth.signInWithOAuth("google", {
    redirect_uri: window.location.origin,
  });
  if (resultado.error) return { ok: false, erro: resultado.error.message };
  return { ok: true };
}

export async function entrarComLovable(): Promise<Resultado> {
  const { lovable } = await import("@/integrations/lovable/index");
  const resultado = await lovable.auth.signInWithOAuth("lovable", {
    redirect_uri: window.location.origin,
  });
  if (resultado.error) return { ok: false, erro: resultado.error.message };
  return { ok: true };
}

export async function recuperarSenha(email: string): Promise<Resultado> {
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${window.location.origin}/reset-password`,
  });
  return error ? { ok: false, erro: error.message } : { ok: true };
}

export async function definirNovaSenha(senha: string): Promise<Resultado> {
  const { error } = await supabase.auth.updateUser({ password: senha });
  return error ? { ok: false, erro: error.message } : { ok: true };
}

export async function sair() {
  await supabase.auth.signOut();
}
