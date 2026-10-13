import { createFileRoute } from "@tanstack/react-router";
import { PublicLanding } from "@/components/PublicLanding";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Crescimento de Verdade — Mentoria e consultoria para crescer com estratégia" },
      {
        name: "description",
        content:
          "Mentoria pessoal e consultoria empresarial para quem quer crescer com estratégia e viver com propósito: diagnóstico, reestruturação e acompanhamento.",
      },
      { property: "og:title", content: "Crescimento de Verdade — Cresça com estratégia" },
      {
        property: "og:description",
        content:
          "Experiência prática de quem empreende há mais de duas décadas para decisões mais assertivas e resultados que façam sentido.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: PublicLanding,
});

