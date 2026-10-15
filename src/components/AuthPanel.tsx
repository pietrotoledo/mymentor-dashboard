import { useState, type FormEvent } from "react";
import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { ArrowRight, LogOut, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import "@lovable.dev/cloud-auth-js/styles.css";
import { getAdminAccess } from "@/lib/access.functions";
import { Button } from "@/components/ui/button";
import { PasswordInput } from "@/components/PasswordInput";
import {
  criarConta,
  entrar,
  entrarComGoogle,
  entrarComLovable,
  recuperarSenha,
  sair,
  useAuthSession,
} from "@/lib/auth";

type Modo = "entrar" | "criar";

const campo =
  "w-full rounded-none border border-brand-line bg-background px-3 py-2.5 text-sm text-foreground outline-none transition focus:border-brand-wine";
const rotulo = "text-[11px] font-semibold uppercase tracking-[0.16em] text-brand-muted";

export function AuthPanel() {
  const { session, carregando } = useAuthSession();
  const checkAccess = useServerFn(getAdminAccess);
  const access = useQuery({
    queryKey: ["admin-access", session?.user.id],
    queryFn: () => checkAccess(),
    enabled: Boolean(session),
    retry: false,
  });
  const [modo, setModo] = useState<Modo>("entrar");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState<string | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  async function aoEnviar(evento: FormEvent) {
    evento.preventDefault();
    setErro(null);
    setAviso(null);
    setEnviando(true);
    const resultado =
      modo === "entrar" ? await entrar(email, senha) : await criarConta(email, senha);
    setEnviando(false);

    if (!resultado.ok) {
      setErro(resultado.erro);
      return;
    }
    if (modo === "criar") {
      setAviso("Confira seu e-mail: enviamos o link para confirmar o acesso.");
      setModo("entrar");
    } else {
      toast.success("Acesso liberado.");
    }
  }

  async function aoRecuperar() {
    setErro(null);
    setAviso(null);
    if (!email) {
      setErro("Digite seu e-mail acima para receber o link de nova senha.");
      return;
    }
    const resultado = await recuperarSenha(email);
    if (!resultado.ok) {
      setErro(resultado.erro);
      return;
    }
    setAviso("Se esse e-mail tiver acesso, o link de nova senha chega em instantes.");
  }

  async function aoSair() {
    await sair();
    toast("Você saiu do sistema.");
  }

  if (carregando) {
    return (
      <div className="border border-brand-line bg-card p-6">
        <p className="animate-pulse text-sm text-brand-muted">Preparando acesso…</p>
      </div>
    );
  }

  if (session) {
    return (
      <div className="border border-brand-line bg-card p-6 shadow-[var(--shadow-soft)]">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-brand-muted">
          <ShieldCheck className="h-4 w-4 text-brand-wine" />
          {access.data?.isAdmin ? "Administrador · acesso completo" : "Conta conectada"}
        </div>
        <p className="mt-3 break-all font-serif text-xl text-brand-ink">
          {session.user.email ?? "Conta conectada"}
        </p>
        <p className="mt-2 text-sm text-brand-muted">
          {access.data?.isAdmin
            ? "Todas as funções: painel, agenda, clientes, CRM, DISC, método e relatórios."
            : access.isPending ? "Verificando suas permissões…" : "Esta conta não tem permissão de administrador."}
        </p>
        {access.data?.isAdmin && (
          <Button asChild className="mt-5 w-full rounded-none">
            <Link to="/painel">Acessar como administrador <ArrowRight className="h-4 w-4" /></Link>
          </Button>
        )}
        {access.isError && <p role="alert" className="mt-3 text-sm text-destructive">Não foi possível verificar suas permissões. Atualize a página.</p>}
        <button
          type="button"
          onClick={aoSair}
          className="mt-3 flex w-full items-center justify-center gap-2 border border-brand-line px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-brand-muted transition hover:border-brand-wine hover:text-brand-wine"
        >
          <LogOut className="h-3.5 w-3.5" /> Sair
        </button>
      </div>
    );
  }

  return (
    <div className="border border-brand-line bg-card p-6 shadow-[var(--shadow-soft)]">
      <p className={rotulo}>{modo === "entrar" ? "Acesso do administrador" : "Criar acesso"}</p>
      <h2 className="mt-2 font-serif text-2xl leading-tight text-brand-ink">
        {modo === "entrar" ? "Entrar na minha área" : "Criar meu login"}
      </h2>
      <p className="mt-2 text-sm text-brand-muted">
        Agenda, clientes, CRM e relatórios em um só lugar — de qualquer aparelho.
      </p>

      <form onSubmit={aoEnviar} className="mt-5 space-y-4">
        <div>
          <label className={rotulo} htmlFor="auth-email">
            E-mail
          </label>
          <input
            id="auth-email"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={`${campo} mt-1.5`}
            placeholder="voce@empresa.com"
          />
        </div>
        <div>
          <label className={rotulo} htmlFor="auth-senha">
            Senha
          </label>
          <PasswordInput
            id="auth-senha"
            required
            minLength={6}
            autoComplete={modo === "entrar" ? "current-password" : "new-password"}
            value={senha}
            onChange={(e) => setSenha(e.target.value)}
            className={campo}
            placeholder="mínimo 6 caracteres"
          />
        </div>

        {modo === "entrar" && (
          <button
            type="button"
            onClick={aoRecuperar}
            className="text-xs font-semibold text-brand-wine underline underline-offset-4"
          >
            Esqueci minha senha
          </button>
        )}

        {erro && (
          <p className="border-l-2 border-brand-wine bg-brand-wine-soft px-3 py-2 text-xs text-brand-wine">
            {erro}
          </p>
        )}
        {aviso && (
          <p className="border-l-2 border-brand-ink bg-secondary px-3 py-2 text-xs text-brand-ink">
            {aviso}
          </p>
        )}

        <button
          type="submit"
          disabled={enviando}
          className="flex w-full items-center justify-center gap-2 bg-brand-wine px-4 py-3 text-sm font-semibold uppercase tracking-[0.1em] text-white transition hover:bg-brand-wine-strong disabled:opacity-60"
        >
          {modo === "entrar" ? "Entrar no sistema" : "Criar conta"}
          <ArrowRight className="h-4 w-4" />
        </button>
      </form>

      <div className="my-5 flex items-center gap-3">
        <span className="h-px flex-1 bg-brand-line" />
        <span className="text-[11px] uppercase tracking-[0.16em] text-brand-muted">ou</span>
        <span className="h-px flex-1 bg-brand-line" />
      </div>

      <div className="space-y-2.5">
        <button
          type="button"
          onClick={async () => {
            const r = await entrarComGoogle();
            if (!r.ok) setErro(r.erro);
          }}
          className="flex w-full items-center justify-center gap-2 border border-brand-line px-4 py-2.5 text-sm font-semibold text-brand-ink transition hover:border-brand-ink"
        >
          <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden>
            <path
              fill="#4285F4"
              d="M23 12.2c0-.8-.1-1.6-.2-2.3H12v4.4h6.2c-.3 1.5-1.1 2.7-2.4 3.6v3h3.9c2.3-2.1 3.3-5.2 3.3-8.7z"
            />
            <path
              fill="#34A853"
              d="M12 24c3.2 0 5.9-1.1 7.7-2.9l-3.9-3c-1 .7-2.4 1.1-3.8 1.1-3 0-5.5-2-6.4-4.7H1.6v3.1C3.4 21.3 7.4 24 12 24z"
            />
            <path
              fill="#FBBC05"
              d="M5.6 14.5c-.2-.7-.4-1.4-.4-2.2s.1-1.5.4-2.2V7H1.6C.8 8.6.3 10.2.3 12s.5 3.4 1.3 5l4-2.5z"
            />
            <path
              fill="#EA4335"
              d="M12 4.8c1.8 0 3.3.6 4.6 1.8l3.4-3.4C17.9 1.2 15.2 0 12 0 7.4 0 3.4 2.7 1.6 7l4 3.1C6.5 6.7 9 4.8 12 4.8z"
            />
          </svg>
          Entrar com Google
        </button>

        <button
          type="button"
          className="lovable-auth-button"
          onClick={async () => {
            const r = await entrarComLovable();
            if (!r.ok) setErro(r.erro);
          }}
        >
          Continue with Lovable
        </button>
      </div>

      <p className="mt-5 text-center text-xs text-brand-muted">
        {modo === "entrar" ? "Ainda não tem acesso?" : "Já tem acesso?"}{" "}
        <button
          type="button"
          onClick={() => {
            setModo(modo === "entrar" ? "criar" : "entrar");
            setErro(null);
            setAviso(null);
          }}
          className="font-semibold text-brand-wine underline underline-offset-4"
        >
          {modo === "entrar" ? "Criar conta" : "Fazer login"}
        </button>
      </p>
    </div>
  );
}
