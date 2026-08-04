import { Link } from "@tanstack/react-router";
import {
  CalendarDays,
  LayoutDashboard,
  Users,
  BarChart3,
  Route as RouteIcon,
  KanbanSquare,
} from "lucide-react";
import type { ReactNode } from "react";

const nav = [
  { to: "/", label: "Painel", icon: LayoutDashboard },
  { to: "/crm", label: "CRM", icon: KanbanSquare },
  { to: "/agenda", label: "Agenda", icon: CalendarDays },
  { to: "/clientes", label: "Clientes", icon: Users },
  { to: "/metodo", label: "Método", icon: RouteIcon },
  { to: "/relatorios", label: "Relatórios", icon: BarChart3 },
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
  return (
    <div className="min-h-screen bg-background">
      <header className="surface-deep">
        <div className="mx-auto w-full max-w-6xl px-5 pt-6 pb-8">
          <div className="flex items-center justify-between">
            <Link to="/" className="flex items-center gap-2">
              <span className="grid h-8 w-8 place-items-center rounded-lg bg-accent font-display text-sm font-bold text-accent-foreground">
                M
              </span>
              <span className="font-display text-sm font-semibold tracking-tight opacity-90">
                Mentoria OS
              </span>
            </Link>
            <nav className="hidden gap-1 md:flex">
              {nav.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  activeOptions={{ exact: item.to === "/" }}
                  className="rounded-full px-3 py-1.5 text-sm opacity-70 transition hover:opacity-100 data-[status=active]:bg-white/15 data-[status=active]:opacity-100"
                >
                  {item.label}
                </Link>
              ))}
            </nav>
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

      <main className="mx-auto w-full max-w-6xl px-5 pt-6 pb-28 md:pb-14">{children}</main>

      <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-card/95 backdrop-blur md:hidden">
        <div className="mx-auto flex max-w-lg">
          {nav.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              activeOptions={{ exact: item.to === "/" }}
              className="flex flex-1 flex-col items-center gap-1 py-2.5 text-[11px] text-muted-foreground transition data-[status=active]:text-primary"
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
