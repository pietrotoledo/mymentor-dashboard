import { Link } from "@tanstack/react-router";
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
} from "lucide-react";
import type { ReactNode } from "react";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { getAdminAccess } from "@/lib/access.functions";
import { Button } from "@/components/ui/button";
import { sair, useAuthSession } from "@/lib/auth";
import { exportarBackupLocal } from "@/lib/backup";
import { Brand } from "@/components/Brand";
import { useMentoria } from "@/lib/mentoria-store";
import { toast } from "sonner";

const nav = [
  { to: "/painel", label: "Painel", icon: LayoutDashboard },
  { to: "/crm", label: "CRM", icon: KanbanSquare },
  { to: "/agenda", label: "Agenda", icon: CalendarDays },
  { to: "/clientes", label: "Clientes", icon: Users },
  { to: "/propostas", label: "Propostas", icon: FileText },
  { to: "/disc", label: "DISC", icon: BrainCircuit },
  { to: "/metodo", label: "Método", icon: RouteIcon },
  { to: "/relatorios", label: "Relatórios", icon: BarChart3 },
  { to: "/dados", label: "Dados", icon: Database },
] as const;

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
  function exportar(sessao = false) {
    try { exportarBackupLocal(sessao ? { clientes, sessoes, leads } : undefined); }
    catch (error) { toast.error(error instanceof Error ? error.message : "Não foi possível exportar os dados."); }
  }
  const checkAccess = useServerFn(getAdminAccess);
  const access = useQuery({
    queryKey: ["admin-access", session?.user.id],
    queryFn: () => checkAccess(),
    enabled: Boolean(session),
    retry: false,
  });

  async function aoSair() {
    await sair();
    window.location.href = "/";
  }

  if (!access.data?.isAdmin) {
    return (
      <main className="grid min-h-screen place-items-center bg-background p-6">
        <div className="max-w-md text-center">
          <h1 className="font-display text-2xl font-semibold">
            {access.isPending ? "Verificando acesso…" : "Acesso restrito ao administrador"}
          </h1>
          {!access.isPending && <p className="mt-3 text-sm text-muted-foreground">Sua conta não tem permissão para acessar a gestão da mentoria.</p>}
          <Button asChild variant="outline" className="mt-5"><Link to="/">Voltar ao início</Link></Button>
        </div>
      </main>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="surface-deep">
        <div className="mx-auto w-full max-w-6xl px-5 pt-6 pb-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <Link to="/" className="flex items-center gap-2">
              <Brand dark />
            </Link>
            <nav className="hidden flex-wrap gap-1 md:flex" aria-label="Gestão">
              {nav.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  className="rounded-full px-3 py-1.5 text-sm opacity-70 transition hover:opacity-100 data-[status=active]:bg-white/15 data-[status=active]:opacity-100"
                >
                  {item.label}
                </Link>
              ))}
            </nav>
            <div className="flex items-center gap-3">
              <span className="hidden text-xs font-semibold opacity-85 lg:inline">Administrador</span>
              {session?.user.email && (
                <span className="hidden max-w-[180px] truncate text-xs opacity-70 lg:inline">
                  {session.user.email}
                </span>
              )}
              <button
                type="button"
                onClick={aoSair}
                className="flex items-center gap-1.5 rounded-full border border-white/25 px-3 py-1.5 text-xs font-semibold opacity-85 transition hover:bg-white/10 hover:opacity-100"
              >
                <LogOut className="h-3.5 w-3.5" /> Sair
              </button>
            </div>
          </div>

          <div className="mt-7 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h1 className="font-display text-2xl font-semibold md:text-3xl">{title}</h1>
              {subtitle && <p className="mt-1 max-w-xl text-sm opacity-75">{subtitle}</p>}
            </div>
            {action}
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl px-5 pt-6 pb-28 md:pb-14">
        {erroArmazenamento && <p role="alert" className="mb-4 rounded-md border border-destructive/30 p-3 text-sm text-destructive">{erroArmazenamento}</p>}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4 text-sm">
          <p className="text-muted-foreground">Os registros desta versão ficam neste navegador. Exporte uma cópia para guardá-los.</p>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" size="sm" onClick={() => exportar()}>Exportar dados salvos</Button>
            {tipoErroArmazenamento === "gravacao" && <Button size="sm" onClick={() => exportar(true)}>Exportar alterações da sessão</Button>}
          </div>
        </div>
        {children}
      </main>

      <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-card/95 backdrop-blur md:hidden">
        <div className="mx-auto flex max-w-xl overflow-x-auto">
          {nav.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className="flex min-w-[54px] flex-1 flex-col items-center gap-1 py-2.5 text-[10px] text-muted-foreground transition data-[status=active]:text-primary"
            >
              <item.icon className="h-5 w-5" />
              {item.label}
            </Link>
          ))}
        </div>
      </nav>
    </div>
  );
}
