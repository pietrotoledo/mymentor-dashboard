import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowDown, ArrowRight, Check } from "lucide-react";
import { AuthPanel } from "@/components/AuthPanel";
import { FASES, METODO } from "@/lib/metodo";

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
  component: Landing,
});

const NAV = [
  { href: "#para-quem", label: "Para quem" },
  { href: "#solucoes", label: "Soluções" },
  { href: "#biografia", label: "Biografia" },
  { href: "#metodo", label: "Método" },
  { href: "#contato", label: "Contato" },
];

const CONTATO_EMAIL = "contato@crescimentodeverdade.com.br";

const PARA_QUEM = [
  {
    titulo: "O dono que virou gargalo",
    texto:
      "Você segura a operação inteira. Quando sai da rotina, tudo trava — e não sobra energia para decidir o que realmente importa.",
  },
  {
    titulo: "Quem fatura e não vê lucro",
    texto:
      "A venda cresce e o dinheiro não aparece. Falta clareza sobre preço, margem, pró-labore e caixa.",
  },
  {
    titulo: "Time desalinhado",
    texto:
      "Retrabalho, gente no lugar errado e cobrança constante. O que falta é estrutura, não mais esforço seu.",
  },
  {
    titulo: "Profissional em virada",
    texto:
      "Você quer dar o próximo passo com método e critério — não no susto nem por tentativa e erro.",
  },
];

const SOLUCOES = [
  {
    titulo: "Mentoria individual",
    texto:
      "Encontros regulares de trabalho sobre a sua operação real: decisões, números, pessoas e prioridades da semana.",
    itens: ["Sessões semanais ou quinzenais", "Plano de ação por fase", "Ajuste de rota contínuo"],
  },
  {
    titulo: "Consultoria empresarial",
    texto:
      "Diagnóstico e reestruturação prática de processos, organograma, precificação e rotina de gestão.",
    itens: ["Mapa de gargalos", "Redesenho de processos", "Indicadores de gestão"],
  },
  {
    titulo: "Acompanhamento contínuo",
    texto:
      "Rotina de revisão com metas e indicadores, para que o plano deixe de ser papel e vire hábito da empresa.",
    itens: ["Revisão mensal de metas", "Painel de indicadores", "Rotina de decisões"],
  },
];

function Marca() {
  return (
    <a href="#" className="flex items-center gap-2.5">
      <svg viewBox="0 0 24 24" className="h-8 w-8 shrink-0" aria-hidden>
        <path d="M12 22C12 14.5 7.8 10 2.5 9c0 7.4 4.2 11.9 9.5 13Z" fill="var(--plan-essencial)" />
        <path d="M12 22c0-7.5 4.2-12 9.5-13 0 7.4-4.2 11.9-9.5 13Z" fill="var(--brand-wine)" />
      </svg>
      <span className="font-display text-sm font-semibold leading-tight tracking-tight text-white">
        Crescimento
        <br />
        de Verdade
      </span>
    </a>
  );
}

function Landing() {
  return (
    <div className="min-h-screen bg-brand-paper text-brand-ink">
      <header className="sticky top-0 z-50 bg-brand-deep">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-6 px-5 py-4">
          <Marca />
          <nav className="hidden items-center gap-7 lg:flex">
            {NAV.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="text-sm text-white/75 transition hover:text-white"
              >
                {item.label}
              </a>
            ))}
          </nav>
          <a
            href="#contato"
            className="bg-brand-wine px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] text-white transition hover:bg-brand-wine-strong"
          >
            Falar com Bruno
          </a>
        </div>
      </header>

      <section className="mx-auto w-full max-w-6xl px-5 pt-14 pb-16 md:pt-20">
        <div className="grid items-start gap-12 lg:grid-cols-[1.1fr_0.9fr]">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-brand-wine">
              Mentoria pessoal e consultoria empresarial
            </p>
            <h1 className="mt-5 font-serif text-4xl leading-[1.08] text-brand-ink md:text-6xl">
              Cresça com estratégia.
              <br />
              <em className="font-medium text-brand-wine">Viva com propósito.</em>
            </h1>
            <p className="mt-6 max-w-xl text-base leading-relaxed text-brand-muted md:text-lg">
              Experiência prática de quem empreende há mais de duas décadas para ajudar você a
              tomar decisões mais assertivas, proteger seu tempo e construir resultados que façam
              sentido para a sua vida.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-6">
              <a
                href="#contato"
                className="bg-brand-wine px-6 py-3.5 text-sm font-semibold uppercase tracking-[0.1em] text-white transition hover:bg-brand-wine-strong"
              >
                Quero conversar
              </a>
              <a
                href="#biografia"
                className="inline-flex items-center gap-2 border-b border-brand-ink/30 pb-1 text-sm font-semibold text-brand-ink transition hover:border-brand-wine hover:text-brand-wine"
              >
                Conheça a trajetória <ArrowDown className="h-4 w-4" />
              </a>
            </div>
          </div>

          <div id="acesso" className="scroll-mt-28">
            <AuthPanel />
          </div>
        </div>
      </section>

      <section id="para-quem" className="scroll-mt-20 border-y border-brand-line bg-card">
        <div className="mx-auto w-full max-w-6xl px-5 py-16 md:py-20">
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-brand-wine">
            Para quem é
          </p>
          <h2 className="mt-4 max-w-2xl font-serif text-3xl leading-tight text-brand-ink md:text-4xl">
            Não é para todo mundo. É para quem quer parar de apagar incêndio.
          </h2>
          <div className="mt-10 grid gap-px bg-brand-line sm:grid-cols-2">
            {PARA_QUEM.map((item) => (
              <div key={item.titulo} className="bg-card p-6 md:p-8">
                <h3 className="font-serif text-xl text-brand-ink">{item.titulo}</h3>
                <p className="mt-3 text-sm leading-relaxed text-brand-muted">{item.texto}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="solucoes" className="scroll-mt-20">
        <div className="mx-auto w-full max-w-6xl px-5 py-16 md:py-20">
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-brand-wine">
            Soluções
          </p>
          <h2 className="mt-4 max-w-2xl font-serif text-3xl leading-tight text-brand-ink md:text-4xl">
            Três formas de trabalhar juntos
          </h2>
          <p className="mt-4 max-w-xl text-sm leading-relaxed text-brand-muted">
            Todo trabalho começa por um diagnóstico da operação atual. A partir dali se define o
            formato, o ritmo e o escopo.
          </p>
          <div className="mt-10 grid gap-8 md:grid-cols-3">
            {SOLUCOES.map((item) => (
              <div key={item.titulo} className="border border-brand-line bg-card p-6">
                <h3 className="font-serif text-xl text-brand-ink">{item.titulo}</h3>
                <p className="mt-3 text-sm leading-relaxed text-brand-muted">{item.texto}</p>
                <ul className="mt-5 space-y-2.5">
                  {item.itens.map((it) => (
                    <li key={it} className="flex items-start gap-2 text-sm text-brand-ink">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-brand-wine" />
                      {it}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="biografia" className="scroll-mt-20 bg-brand-deep text-white">
        <div className="mx-auto grid w-full max-w-6xl gap-10 px-5 py-16 md:py-20 lg:grid-cols-[1.2fr_0.8fr]">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-white/60">
              Biografia
            </p>
            <h2 className="mt-4 font-serif text-3xl leading-tight md:text-4xl">
              Quem conduz o trabalho
            </h2>
            <p className="mt-6 max-w-2xl text-base leading-relaxed text-white/80">
              Bruno Toledo empreende há mais de duas décadas. Viveu na própria pele o ciclo de
              crescer sem estrutura: faturamento subindo, tempo sumindo e decisões cada vez mais
              pesadas tomadas no escuro.
            </p>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-white/80">
              Daí nasceu o método <strong className="font-semibold text-white">
                {METODO.nome}
              </strong>
              : uma sequência prática de fases para organizar a operação, enxugar o que não dá
              resultado e devolver ao dono a condição de decidir bem.
            </p>
          </div>
          <div className="border border-white/15 p-6">
            {[
              { numero: "20+", texto: "anos empreendendo e administrando empresas" },
              { numero: "5", texto: "fases do método, do caos à escala" },
              { numero: "100%", texto: "do plano aplicado na operação real do mentorado" },
            ].map((item) => (
              <div key={item.numero} className="border-b border-white/15 py-4 first:pt-0 last:border-0">
                <p className="font-serif text-3xl text-white">{item.numero}</p>
                <p className="mt-1 text-sm text-white/70">{item.texto}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="metodo" className="scroll-mt-20">
        <div className="mx-auto w-full max-w-6xl px-5 py-16 md:py-20">
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-brand-wine">
            Método
          </p>
          <h2 className="mt-4 font-serif text-3xl leading-tight text-brand-ink md:text-4xl">
            {METODO.nome}
          </h2>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-brand-muted md:text-base">
            {METODO.subtitulo}
          </p>
          <ol className="mt-10 divide-y divide-brand-line border-y border-brand-line">
            {FASES.map((fase) => (
              <li key={fase.numero} className="grid gap-2 py-6 md:grid-cols-[auto_1fr_1.2fr] md:gap-8">
                <span className="font-serif text-2xl text-brand-wine">
                  {String(fase.numero).padStart(2, "0")}
                </span>
                <h3 className="font-display text-lg font-semibold text-brand-ink">{fase.titulo}</h3>
                <p className="text-sm leading-relaxed text-brand-muted">{fase.promessa}</p>
              </li>
            ))}
          </ol>
          <p className="mt-6 text-sm text-brand-muted">
            Ferramentas, canvas e entregáveis de cada fase ficam dentro do sistema, junto com a sua
            agenda e os seus mentorados.
          </p>
        </div>
      </section>

      <section id="contato" className="scroll-mt-20 bg-brand-wine text-white">
        <div className="mx-auto grid w-full max-w-6xl gap-8 px-5 py-16 md:py-20 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
          <div>
            <h2 className="font-serif text-3xl leading-tight md:text-4xl">Vamos conversar</h2>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-white/85">
              Conte onde a sua operação trava hoje. A primeira conversa é um diagnóstico honesto:
              se a mentoria não for o caminho, você fica sabendo nisso logo no início.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <a
                href={`mailto:${CONTATO_EMAIL}?subject=Quero%20conversar%20sobre%20mentoria`}
                className="bg-white px-6 py-3.5 text-sm font-semibold uppercase tracking-[0.1em] text-brand-wine transition hover:bg-brand-paper"
              >
                Falar com Bruno
              </a>
              <Link
                to="/_authenticated/painel"
                className="border border-white/40 px-6 py-3.5 text-sm font-semibold uppercase tracking-[0.1em] text-white transition hover:border-white hover:bg-white/10"
              >
                Entrar no sistema
              </Link>
            </div>
          </div>
          <div className="border border-white/25 p-6">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-white/60">
              Atendimento
            </p>
            <p className="mt-3 break-all font-serif text-xl">{CONTATO_EMAIL}</p>
            <p className="mt-3 text-sm text-white/70">
              Mentoria individual e consultoria para empresas de pequeno e médio porte.
            </p>
          </div>
        </div>
      </section>

      <footer className="bg-brand-deep text-white">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-5 py-10 md:flex-row md:items-center md:justify-between">
          <Marca />
          <nav className="flex flex-wrap gap-5">
            {NAV.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="text-sm text-white/65 transition hover:text-white"
              >
                {item.label}
              </a>
            ))}
            <a
              href="#acesso"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-white transition hover:text-white/80"
            >
              Acesso <ArrowRight className="h-3.5 w-3.5" />
            </a>
          </nav>
          <p className="text-xs text-white/50">
            © {new Date().getFullYear()} {METODO.nome}
          </p>
        </div>
      </footer>
    </div>
  );
}
