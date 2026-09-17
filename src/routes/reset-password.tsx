import { useEffect, useState, type FormEvent } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowRight, KeyRound, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { definirNovaSenha } from "@/lib/auth";

export const Route = createFileRoute("/reset-password")({
  head: () => ({
    meta: [
      { title: "Definir nova senha — Crescimento de Verdade" },
      {
        name: "description",
        content: "Escolha uma nova senha para voltar ao seu painel de clientes, agenda e relatórios.",
      },
      { property: "og:title", content: "Definir nova senha — Crescimento de Verdade" },
      {
        property: "og:description",
        content: "Escolha uma nova senha para voltar ao seu painel.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
    links: [],
  }),
  errorComponent: () => (
    <div className="flex min-h-screen items-center justify-center bg-brand-paper px-6">
      <p className="max-w-md text-center font-serif text-xl text-brand-ink">
        Não conseguimos abrir esta tela. Volte para a página inicial e peça um novo link de
        recuperação.
      </p>
    </div>
  ),
  component: DefinirNovaSenha,
});

const campo =
  "w-full rounded-none border border-brand-line bg-background px-3 py-2.5 text-sm text-foreground outline-none transition focus:border-brand-wine";
const rotulo = "text-[11px] font-semibold uppercase tracking-[0.16em] text-brand-muted";

function DefinirNovaSenha() {
  const navegar = useNavigate();
  const [linkValido, setLinkValido] = useState<boolean | null>(null);
  const [senha, setSenha] = useState("");
  const [confirmacao, setConfirmacao] = useState("");
  const [erro, setErro] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  useEffect(() => {
    let ativo = true;

    const { data } = supabase.auth.onAuthStateChange((evento) => {
      if (!ativo) return;
      if (evento === "PASSWORD_RECOVERY") setLinkValido(true);
    });

    if (window.location.hash.includes("type=recovery")) {
      setLinkValido(true);
      return () => {
        ativo = false;
        data.subscription.unsubscribe();
      };
    }

    // O link já pode ter sido trocado pela sessão antes desta tela abrir.
    supabase.auth.getSession().then(({ data: dados }) => {
      if (!ativo) return;
      if (dados.session) setLinkValido(true);
      else setLinkValido(false);
    });

    return () => {
      ativo = false;
      data.subscription.unsubscribe();
    };
  }, []);

  async function aoEnviar(evento: FormEvent) {
    evento.preventDefault();
    setErro(null);

    if (senha.length < 6) {
      setErro("A nova senha precisa ter pelo menos 6 caracteres.");
      return;
    }
    if (senha !== confirmacao) {
      setErro("As duas senhas precisam ser iguais.");
      return;
    }

    setEnviando(true);
    const resultado = await definirNovaSenha(senha);
    setEnviando(false);

    if (!resultado.ok) {
      setErro(resultado.erro);
      return;
    }

    toast.success("Senha atualizada. Bem-vindo de volta.");
    await navegar({ to: "/painel", replace: true });
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-brand-paper px-6 py-16 text-brand-ink">
      <div className="w-full max-w-md">
        <div className="mb-8 flex items-center gap-2">
          <ShieldCheck className="h-5 w-5 text-brand-wine" />
          <span className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-muted">
            Crescimento de Verdade
          </span>
        </div>

        {linkValido === false ? (
          <div className="border border-brand-line bg-card p-6 shadow-[var(--shadow-soft)]">
            <h1 className="font-serif text-2xl leading-tight text-brand-ink">
              Este link não é mais válido
            </h1>
            <p className="mt-3 text-sm text-brand-muted">
              Ele pode ter expirado ou já foi usado. Volte para a página inicial e use
              “Esqueci minha senha” para receber um link novo.
            </p>
            <Link
              to="/"
              className="mt-5 flex w-full items-center justify-center gap-2 bg-brand-wine px-4 py-3 text-sm font-semibold uppercase tracking-[0.1em] text-white transition hover:bg-brand-wine-strong"
            >
              Voltar para o início <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        ) : (
          <div className="border border-brand-line bg-card p-6 shadow-[var(--shadow-soft)]">
            <p className={rotulo}>Recuperar acesso</p>
            <h1 className="mt-2 font-serif text-2xl leading-tight text-brand-ink">
              Escolha uma nova senha
            </h1>
            <p className="mt-2 text-sm text-brand-muted">
              Depois de salvar, você entra no sistema com a senha nova.
            </p>

            <form onSubmit={aoEnviar} className="mt-5 space-y-4">
              <div>
                <label className={rotulo} htmlFor="nova-senha">
                  Nova senha
                </label>
                <input
                  id="nova-senha"
                  type="password"
                  required
                  minLength={6}
                  autoComplete="new-password"
                  value={senha}
                  onChange={(e) => setSenha(e.target.value)}
                  className={`${campo} mt-1.5`}
                  placeholder="mínimo 6 caracteres"
                />
              </div>
              <div>
                <label className={rotulo} htmlFor="confirmar-senha">
                  Repetir nova senha
                </label>
                <input
                  id="confirmar-senha"
                  type="password"
                  required
                  minLength={6}
                  autoComplete="new-password"
                  value={confirmacao}
                  onChange={(e) => setConfirmacao(e.target.value)}
                  className={`${campo} mt-1.5`}
                  placeholder="digite de novo"
                />
              </div>

              {erro && (
                <p className="border-l-2 border-brand-wine bg-brand-wine-soft px-3 py-2 text-xs text-brand-wine">
                  {erro}
                </p>
              )}

              <button
                type="submit"
                disabled={enviando || linkValido === null}
                className="flex w-full items-center justify-center gap-2 bg-brand-wine px-4 py-3 text-sm font-semibold uppercase tracking-[0.1em] text-white transition hover:bg-brand-wine-strong disabled:opacity-60"
              >
                {linkValido === null
                  ? "Confirmando seu link…"
                  : "Salvar nova senha e entrar"}
                <KeyRound className="h-4 w-4" />
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
