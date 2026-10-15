import { Link, useNavigate } from "@tanstack/react-router";
import {
  CalendarDays,
  LayoutDashboard,
  Users,
  BarChart3,
  Route as RouteIcon,
  KanbanSquare,
  LogOut,
  BrainCircuit,
  FileText,
  Database,
  Menu,
  Search,
  Download,
} from "lucide-react";
import { useState, type ReactNode, type FormEvent } from "react";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { getAdminAccess } from "@/lib/access.functions";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetTrigger,
} from "@/components/ui/sheet";
import { sair, useAuthSession } from "@/lib/auth";
import { exportarBackupLocal } from "@/lib/backup";
import { Brand } from "@/components/Brand";
import { useMentoria } from "@/lib/mentoria-store";
import { toast } from "sonner";

const nav = [
  { to: "/painel", label: "Início", icon: LayoutDashboard },
  { to: "/clientes", label: "Clientes", icon: Users },
  { to: "/agenda", label: "Agenda", icon: CalendarDays },
  { to: "/crm", label: "Funil de contatos", icon: KanbanSquare },
  { to: "/propostas", label: "Propostas", icon: FileText },
  { to: "/disc", label: "Análise DISC", icon: BrainCircuit },
  { to: "/metodo", label: "Método de mentoria", icon: RouteIcon },
  { to: "/relatorios", label: "Relatórios", icon: BarChart3 },
  { to: "/dados", label: "Cópias dos dados", icon: Database },
] as const;

function Navigation({ onSelect }: { onSelect?: () => void }) {
  return (
    <nav aria-label="Navegação do sistema" className="space-y-1 px-3">
      {nav.map((item) => (
        <Link
          key={item.to}
          to={item.to}
          onClick={onSelect}
          className="flex min-h-12 items-center gap-3 rounded-lg border-l-4 border-transparent px-3 py-3 text-[15px] font-medium text-white/85 hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e5d7b4] data-[status=active]:border-[#c4a45f] data-[status=active]:bg-white/15 data-[status=active]:text-white"
        >
          <item.icon className="h-5 w-5 shrink-0" aria-hidden="true" />
          <span>{item.label}</span>
        </Link>
      ))}
    </nav>
  );
}

export function AppShell({
  title,
  subtitle,
  action,
  children,
}: {
  title: string;
  subtitle?: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  const { session } = useAuthSession();
  const { erroArmazenamento, tipoErroArmazenamento, clientes, sessoes, leads } = useMentoria();
  const [menuOpen, setMenuOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [saindo, setSaindo] = useState(false);
  const navigate = useNavigate();
  const checkAccess = useServerFn(getAdminAccess);
  const access = useQuery({
    queryKey: ["admin-access", session?.user.id],
    queryFn: () => checkAccess(),
    enabled: Boolean(session),
    retry: false,
  });
  function exportar(atual = false) {
    try {
      exportarBackupLocal(atual ? { clientes, sessoes, leads } : undefined);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Não foi possível exportar os dados.");
    }
  }
  function buscar(event: FormEvent) {
    event.preventDefault();
    void navigate({ to: "/clientes", search: { q: query.trim() } });
  }
  async function aoSair() {
    setSaindo(true);
    try {
      await sair();
      window.location.href = "/";
    } catch {
      setSaindo(false);
      toast.error("Não foi possível sair. Tente novamente.");
    }
  }
  if (!access.data?.isAdmin)
    return (
      <main className="grid min-h-screen place-items-center bg-background p-6">
        <div className="max-w-md text-center">
          <h1 className="font-display text-2xl font-semibold">
            {access.isPending ? "Verificando acesso…" : "Acesso restrito ao administrador"}
          </h1>
          {!access.isPending && (
            <p className="mt-3 text-muted-foreground">
              Sua conta não tem permissão para acessar a gestão da mentoria.
            </p>
          )}
          <Button asChild variant="outline" className="mt-5">
            <Link to="/">Voltar ao início</Link>
          </Button>
        </div>
      </main>
    );

  return (
    <div className="management-shell min-h-screen bg-background">
      <a
        href="#conteudo-principal"
        className="sr-only z-[100] rounded bg-white px-4 py-3 text-primary focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Ir para o conteúdo
      </a>
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col bg-[#0f2538] lg:flex">
        <Link
          to="/painel"
          className="block shrink-0 px-6 py-7"
          aria-label="Crescimento de Verdade — painel do sistema"
        >
          <Brand dark />
        </Link>
        <div className="min-h-0 flex-1 overflow-y-auto py-2">
          <Navigation />
        </div>
        <div className="shrink-0 border-t border-white/15 p-5">
          <p className="text-sm font-medium text-white">Sua área de gestão</p>
          <p className="mt-1 break-all text-sm text-white/70">{session?.user.email}</p>
          <button
            type="button"
            onClick={aoSair}
            disabled={saindo}
            className="mt-3 flex min-h-11 w-full items-center gap-3 rounded-md px-2 text-sm text-white hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-[#e5d7b4]"
          >
            <LogOut className="h-5 w-5" />
            {saindo ? "Saindo…" : "Sair do sistema"}
          </button>
        </div>
      </aside>
      <div className="min-w-0 lg:pl-64">
        <header className="border-b border-border bg-card px-4 py-4 sm:px-7">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-4">
            <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
              <SheetTrigger asChild>
                <Button variant="outline" className="min-h-11 lg:hidden">
                  <Menu className="h-5 w-5" />
                  Menu
                </Button>
              </SheetTrigger>
              <SheetContent
                side="left"
                className="flex w-[min(320px,90vw)] flex-col border-0 bg-[#0f2538] p-0 text-white motion-reduce:animate-none motion-reduce:transition-none [&>button]:min-h-11 [&>button]:min-w-11 [&>button]:text-white"
              >
                <SheetHeader className="shrink-0 px-6 pt-7 pb-4 text-left">
                  <Brand dark />
                  <SheetTitle className="sr-only">Menu do sistema</SheetTitle>
                  <SheetDescription className="sr-only">
                    Escolha uma seção para continuar.
                  </SheetDescription>
                </SheetHeader>
                <div className="min-h-0 flex-1 overflow-y-auto">
                  <Navigation onSelect={() => setMenuOpen(false)} />
                </div>
                <div className="shrink-0 p-5">
                  <Button
                    variant="outline"
                    onClick={aoSair}
                    disabled={saindo}
                    className="min-h-11 w-full bg-transparent text-white hover:bg-white/10 hover:text-white"
                  >
                    <LogOut />
                    {saindo ? "Saindo…" : "Sair do sistema"}
                  </Button>
                </div>
              </SheetContent>
            </Sheet>
            <form
              role="search"
              onSubmit={buscar}
              className="order-2 flex min-w-0 basis-full items-center gap-2 sm:order-none sm:flex-1 sm:basis-auto sm:max-w-xl"
            >
              <label htmlFor="busca-sistema" className="sr-only">
                Pesquisar clientes no sistema
              </label>
              <div className="relative min-w-0 flex-1">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
                <input
                  id="busca-sistema"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  type="search"
                  placeholder="Pesquisar clientes"
                  className="h-12 w-full rounded-lg border border-input bg-background pr-3 pl-10 text-base outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                />
              </div>
              <Button type="submit" variant="outline" className="min-h-12 px-4">
                Buscar
              </Button>
            </form>
            <span className="ml-auto hidden text-sm text-muted-foreground xl:block">
              Crescimento de Verdade
            </span>
          </div>
        </header>
        <main
          id="conteudo-principal"
          tabIndex={-1}
          className="mx-auto w-full max-w-7xl px-4 py-7 outline-none sm:px-7 lg:py-9"
        >
          <div className="mb-7 flex flex-wrap items-start justify-between gap-5">
            <div>
              <h1 className="font-display text-2xl font-semibold sm:text-3xl">{title}</h1>
              {subtitle && (
                <p className="mt-2 max-w-2xl text-base leading-relaxed text-muted-foreground">
                  {subtitle}
                </p>
              )}
            </div>
            {action}
          </div>
          {erroArmazenamento && (
            <p
              role="alert"
              className="mb-5 rounded-md border border-destructive/30 p-4 text-base text-destructive"
            >
              {erroArmazenamento}
            </p>
          )}
          {children}
          <footer className="mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-5 text-sm text-muted-foreground">
            <p>Dados salvos neste navegador. Guarde uma cópia regularmente.</p>
            <div className="flex flex-wrap gap-2">
              <Button
                variant="link"
                className="min-h-11 text-muted-foreground"
                onClick={() => {
                  if (window.confirm("Deseja ir para a página pública? Você continuará conectado ao sistema.")) {
                    void navigate({ to: "/" });
                  }
                }}
              >
                Página pública
              </Button>
              <Button variant="outline" className="min-h-11" onClick={() => exportar()}>
                <Download className="h-4 w-4" />
                Exportar dados salvos
              </Button>
              {tipoErroArmazenamento === "gravacao" && (
                <Button className="min-h-11" onClick={() => exportar(true)}>
                  Exportar alterações da sessão
                </Button>
              )}
            </div>
          </footer>
        </main>
      </div>
    </div>
  );
}
