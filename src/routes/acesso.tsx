import { createFileRoute, Link } from "@tanstack/react-router";
import { AuthPanel } from "@/components/AuthPanel";
import { Brand } from "@/components/Brand";

export const Route = createFileRoute("/acesso")({
  head: () => ({ meta: [
    { title: "Acesso | Crescimento de Verdade" },
    { name: "description", content: "Entre na sua área de gestão da mentoria Crescimento de Verdade." },
    { property: "og:title", content: "Acesso | Crescimento de Verdade" },
    { property: "og:description", content: "Acesse a gestão de clientes, agenda e acompanhamento da mentoria." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
    { name: "robots", content: "noindex" },
  ] }),
  component: Acesso,
});

function Acesso() {
  return <main className="min-h-screen bg-background px-5 py-12">
    <div className="mx-auto max-w-md">
      <Link to="/" aria-label="Crescimento de Verdade — início"><Brand /></Link>
      <h1 className="mt-10 mb-3 font-display text-3xl">Acessar a gestão</h1>
      <p className="mb-7 text-muted-foreground">Organize clientes, sessões e o acompanhamento da mentoria.</p>
      <AuthPanel />
      <Link to="/" className="mt-6 inline-block text-sm underline">Voltar à apresentação</Link>
    </div>
  </main>;
}
