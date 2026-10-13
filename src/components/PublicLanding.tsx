import { useRef, useEffect } from "react";
import "@/landing.css";

export function PublicLanding() {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const element = root.current;
    if (!element) return;
    const menu = element.querySelector<HTMLDetailsElement>(".mobile-menu");
    const onClick = (event: MouseEvent) => {
      const target = event.target instanceof Element ? event.target : null;
      if (!target) return;
      if (target.closest(".mobile-menu a") && menu) menu.open = false;
      if (menu && !menu.contains(target)) menu.open = false;
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape" && menu?.open) {
        menu.open = false;
        menu.querySelector("summary")?.focus();
      }
    };
    document.addEventListener("click", onClick);
    document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("click", onClick); document.removeEventListener("keydown", onKey); };
  }, []);
  return <div className="public-landing" ref={root}>
  {/* Header */}
  <header className="site-header">
    <nav className="nav wrap" aria-label="Navegação principal">
      <a className="brand" href="#inicio" aria-label="Crescimento de Verdade - início">
        <img src="/marca/logo-simbolo.png" alt="" />
        <span>Crescimento<br />de Verdade</span>
      </a>
      <div className="nav-links">
        <a href="#para-quem">Para quem</a>
        <a href="#solucoes">Soluções</a>
        <a href="#biografia">Biografia</a>
        <a href="#metodo">Método</a>
        <a href="#contato">Contato</a><a href="/acesso">Acessar sistema</a>
      </div>

      <a className="button button-small" href="#contato">Falar com Bruno</a>
      <details className="mobile-menu">
        <summary>Menu <span aria-hidden="true">☰</span></summary>
        <div className="mobile-menu-links">
          <a href="#para-quem">Para quem</a>
          <a href="#solucoes">Soluções</a>
          <a href="#biografia">Biografia</a>
          <a href="#metodo">Método</a>
          <a href="#contato">Contato</a><a href="/acesso">Acessar sistema</a>
        </div>
      </details>
    </nav>
  </header>

  <main id="inicio">
    {/* Hero */}
    <section className="hero">
      <div className="hero-content wrap reveal">
        <div className="hero-intro">
          <p className="kicker">Mentoria pessoal e consultoria empresarial</p>
          <h1>Cresça com estratégia.<br /><em>Viva com propósito.</em></h1>
          <p className="hero-copy">
            Experiência prática de quem empreende há mais de duas décadas para ajudar você a tomar decisões mais assertivas,
            proteger seu tempo e construir resultados que façam sentido para a sua vida.
          </p>

          <div className="actions">
            <a className="button" href="#contato">Quero conversar</a>
            <a className="text-link" href="#solucoes">Conheça o método <span aria-hidden="true">↓</span></a>
          </div>
          <blockquote className="hero-quote">
            <span className="quote-gold" aria-hidden="true">“</span>Não existe CNPJ saudável quando o CPF de quem decide está adoecido.<span className="quote-gold" aria-hidden="true">”</span>
          </blockquote>
        </div>

        <figure className="hero-portrait">
          <div className="hero-portrait-frame">
            <img src="/marca/bruno-capa-proxima.png" alt="Bruno Toledo sorrindo, de camisa preta, sentado à mesa de trabalho com seu notebook" width="900" height="992" fetchPriority="high" />
          </div>
          <figcaption className="hero-caption">
            <p><span className="hero-caption-name">Bruno Toledo.</span> empresário há mais de 2 décadas e criador do método Crescimento de Verdade.</p>
            <a className="button button-small hero-bio-button" href="#biografia">Conheça minha trajetória</a>
          </figcaption>
        </figure>
      </div>

    </section>

    {/* Para quem */}
    <section id="para-quem" className="audience section">
      <div className="wrap">
        <div className="section-heading reveal">
          <p className="kicker">Para quem é</p>
          <h2>Experiência para decisões que não podem depender de tentativa e erro.</h2>
          <p>Para quem quer abrir o primeiro negócio ou organizar uma pequena empresa, com clareza, método e a experiência de quem já percorreu esse caminho.</p>
        </div>

        <div className="audience-grid">
          <article className="audience-item reveal">
            <h3>Pequenos negócios em crescimento</h3>
            <p>Para quem tem uma banca, um lava-jato ou outro pequeno negócio e quer organizar a gestão, encontrar gargalos e crescer de forma sustentável.</p>
          </article>

          <article className="audience-item reveal">
            <h3>Quem vai abrir o primeiro negócio</h3>
            <p>Jovens adultos e profissionais que querem empreender com orientação para planejar o negócio e tomar as primeiras decisões.</p>
          </article>

          <article className="audience-item reveal">
            <h3>Pessoas em transição</h3>
            <p>Para quem tem uma boa carreira, mas perdeu o sentido, deseja uma nova direção ou precisa decidir com mais segurança.</p>
          </article>
        </div>
      </div>
    </section>

    {/* Soluções */}
    <section id="solucoes" className="solutions section">
      <div className="wrap solution-layout">
        <div className="solution-intro reveal">
          <p className="kicker kicker-light">Duas frentes, uma visão</p>
          <h2>A empresa precisa dar lucro. A vida precisa ter sentido.</h2>
          <p>
            O trabalho começa pelo diagnóstico do momento atual e avança com um plano realista, acompanhamento próximo e
            ferramentas adequadas ao perfil de cada pessoa ou negócio.
          </p>
        </div>

        <div className="solution-list">
          <article className="solution reveal">
            <div>
              <p className="solution-label">Consultoria empresarial</p>
              <h3>Para o seu CNPJ crescer com direção</h3>
              <ul>
                <li>Diagnóstico estratégico e financeiro</li>
                <li>Planejamento, posicionamento e captação de clientes</li>
                <li>Gestão, processos, liderança e rentabilidade</li>
                <li>Expansão, novas unidades e avaliação de oportunidades</li>
              </ul>
            </div>
          </article>

          <article className="solution reveal">
            <div>
              <p className="solution-label">Mentoria pessoal</p>
              <h3>Para o seu CPF avançar com propósito</h3>
              <ul>
                <li>Clareza para transições de carreira e novos negócios</li>
                <li>Mapeamento comportamental e DISC</li>
                <li>Decisões alinhadas a valores, família e futuro</li>
                <li>Acompanhamento para transformar intenção em movimento</li>
              </ul>
            </div>
          </article>
        </div>
      </div>
    </section>

    {/* Biografia */}
    <section id="biografia" className="bio section">
      <div className="wrap bio-grid">
        <div className="photo-stack photo-stack-single reveal">
          <div className="photo-slot photo-slot-portrait photo-filled">
            <img src="/marca/bruno-biografia.png" alt="Bruno Toledo sorrindo, de braços cruzados, diante das marcas de suas empresas" width="867" height="1153" loading="lazy" />
          </div>

        </div>

        <div className="bio-copy reveal">
          <p className="kicker">Biografia</p>
          <h2>Bruno Toledo.<br />Empresário por experiência, mentor por propósito.</h2>
          <p className="lead">
            Antes de orientar decisões, Bruno viveu muitas delas: começou a trabalhar ainda criança, foi professor de
            Biologia, conquistou estabilidade no serviço público e escolheu deixá-la para construir uma nova história.
          </p>
          <p>
            Morou quatro anos nos Estados Unidos, onde passou por diferentes funções até chegar à gestão empresarial. A
            experiência internacional continuou na Europa e, de volta ao Brasil, transformou aprendizado em ação:
            participou da criação e condução de empresas nos setores de logística, transporte e armazenagem, com atuação nacional.
          </p>
          <p>
            São mais de 2 décadas empreendendo, estudando mercados, tecnologia, gestão e comportamento. Com formação
            complementar em administração pela FGV, além de cursos, imersões e experiências em consultoria, Bruno reúne
            conhecimento técnico e a vivência de quem também enfrentou crises, perdas, mudanças de rota e recomeços.
          </p>
          <p>
            Hoje, usa essa bagagem para ajudar pessoas a ganhar tempo, evitar erros previsíveis e construir empresas que
            financiem seus sonhos, sem abandonar aquilo que sustenta uma vida inteira: fé, família, caráter e propósito.
          </p>

          <div className="bio-values">
            <span>Fé</span>
            <span>Família</span>
            <span>Estratégia</span>
            <span>Resultado</span>
          </div>
        </div>
      </div>
    </section>

    {/* Propósito */}
    <section className="purpose section">
      <div className="wrap purpose-grid">
        <div className="purpose-copy reveal">
          <p className="kicker">Valores que orientam</p>
          <h2>Prosperidade sem perder o que realmente importa.</h2>
          <p>
            A Crescimento de Verdade parte de valores cristãos e acredita na empresa como instrumento de transformação:
            para gerar trabalho, servir pessoas, fortalecer famílias e realizar sonhos.
          </p>
          <p>
            Fé e estratégia não ocupam lados opostos. Princípios como responsabilidade, prudência, serviço e boa
            administração ajudam a tomar decisões melhores no cotidiano e a atravessar as armadilhas do crescimento sem perder a essência.
          </p>
        </div>

        <figure className="consulting-photo reveal">
          <div className="purpose-gallery">
            <img className="purpose-gallery-wide" src="/marca/bruno-valores-escritorio.png" alt="Bruno Toledo sorrindo em seu escritório, ao lado da apresentação do Crescimento de Verdade" width="1600" height="900" loading="lazy" />
            <img className="purpose-gallery-work" src="/marca/bruno-valores-trabalho.png" alt="Bruno Toledo de blazer e óculos, trabalhando no notebook" width="900" height="1600" loading="lazy" />
            <img className="purpose-gallery-meeting" src="/marca/bruno-valores-reuniao.png" alt="Bruno Toledo conversando com outra pessoa em uma reunião no escritório" width="900" height="1600" loading="lazy" />
          </div>
          <figcaption>Escuta, proximidade e estratégia para orientar cada próximo passo.</figcaption>
        </figure>
      </div>
    </section>

    {/* Método */}
    <section id="metodo" className="method section">
      <div className="wrap">
        <div className="section-heading reveal">
          <p className="kicker">Como funciona</p>
          <h2>Da dúvida à decisão. Da decisão ao resultado.</h2>
        </div>

        <div className="method-track">
          <article className="method-step reveal">
            <span>01</span>
            <h3>Diagnóstico</h3>
            <p>Entender a realidade da pessoa e do negócio, sem respostas prontas ou maquiagem.</p>
          </article>

          <article className="method-step reveal">
            <span>02</span>
            <h3>Perfil</h3>
            <p>Mapear comportamento, forças, riscos e a forma mais adequada de conduzir o processo.</p>
          </article>

          <article className="method-step reveal">
            <span>03</span>
            <h3>Estratégia</h3>
            <p>Definir prioridades, agenda, metas e um caminho executável para o próximo nível.</p>
          </article>

          <article className="method-step reveal">
            <span>04</span>
            <h3>Acompanhamento</h3>
            <p>Medir, ajustar a rota e sustentar as decisões até que o resultado se torne consistente.</p>
          </article>
        </div>
      </div>
    </section>

    {/* Chamada final */}
    <section className="closing">
      <div className="wrap closing-inner reveal">
        <p className="kicker kicker-light">Seu próximo capítulo</p>
        <h2>Você não precisa descobrir tudo sozinho.</h2>
        <p>Uma conversa pode revelar o ponto que está travando sua empresa, sua carreira ou sua próxima decisão.</p>
        <a
          className="button button-gold"
          href="https://wa.me/5561991649279?text=Ol%C3%A1%2C%20Bruno.%20Quero%20agendar%20uma%20conversa%20sobre%20meu%20pr%C3%B3ximo%20passo."
          target="_blank"
          rel="noopener"
        >
          Agendar uma conversa
        </a>
      </div>
    </section>

    {/* Contato */}
    <section id="contato" className="contact section">
      <div className="wrap">
        <div className="section-heading reveal">
          <p className="kicker">Onde estamos</p>
          <h2>Atendimento presencial e remoto.</h2>
        </div>

        <div className="contact-grid">
          <article className="location reveal">
            <p className="location-city">João Pessoa — PB</p>
            <h3>Unidade Manaíra</h3>
            <address>
              Av. Ingá, 878<br />
              Manaíra, João Pessoa — PB<br />
              CEP 58038-251
            </address>
            <p className="phone">(83) 98733-2441</p>
            <div className="location-actions">
              <a href="https://www.google.com/maps/search/?api=1&query=Av.%20Ing%C3%A1%2C%20878%2C%20Mana%C3%ADra%2C%20Jo%C3%A3o%20Pessoa%20PB%2058038-251" target="_blank" rel="noopener">Ver no mapa</a>
              <a href="https://wa.me/5583987332441?text=Ol%C3%A1!%20Quero%20agendar%20uma%20conversa." target="_blank" rel="noopener">WhatsApp</a>
            </div>
          </article>

          <article className="location reveal">
            <p className="location-city">Brasília — DF</p>
            <h3>Unidade Cidade do Automóvel</h3>
            <address>
              SCIA 12, Conjunto 1, Lote 6, Galpão 7<br />
              Cidade do Automóvel, Brasília — DF<br />
              CEP 71250-135
            </address>
            <p className="phone">(61) 99164-9279</p>
            <div className="location-actions">
              <a href="https://www.google.com/maps/search/?api=1&query=SCIA%2012%20Conjunto%201%20Lote%206%20Galp%C3%A3o%207%2C%20Bras%C3%ADlia%20DF%2071250-135" target="_blank" rel="noopener">Ver no mapa</a>
              <a href="https://wa.me/5561991649279?text=Ol%C3%A1!%20Quero%20agendar%20uma%20conversa." target="_blank" rel="noopener">WhatsApp</a>
            </div>
          </article>
        </div>
      </div>
    </section>
  </main>

  {/* Rodapé */}
  <footer>
    <div className="wrap footer-inner">
      <a className="brand brand-footer" href="#inicio">
        <img src="/marca/logo-simbolo.png" alt="" />
        <span>Crescimento<br />de Verdade</span>
      </a>

      <p>Mentoria pessoal e consultoria empresarial<br />com propósito, estratégia e resultado.</p>

      <div className="footer-links">
        <a className="footer-instagram" href="https://instagram.com/crescimentodeverdade" target="_blank" rel="noopener">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
            <rect x="3" y="3" width="18" height="18" rx="5"/>
            <circle cx="12" cy="12" r="4"/>
            <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/>
          </svg>
          <span>Instagram</span>
        </a>
        <a className="footer-whatsapp" href="https://wa.me/5561991649279" target="_blank" rel="noopener">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M20.52 3.48A11.88 11.88 0 0 0 12.04 0C5.43 0 .05 5.38.05 11.99c0 2.11.55 4.17 1.6 5.99L0 24l6.16-1.62a11.93 11.93 0 0 0 5.88 1.5h.01c6.61 0 11.99-5.38 11.99-11.99a11.9 11.9 0 0 0-3.52-8.41Zm-8.48 18.38a9.92 9.92 0 0 1-5.06-1.38l-.36-.21-3.66.96.98-3.57-.23-.37a9.93 9.93 0 1 1 8.33 4.57Zm5.45-7.44c-.3-.15-1.77-.87-2.05-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.95 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.18.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.68-1.63-.93-2.23-.24-.58-.48-.5-.67-.51h-.57c-.2 0-.52.07-.8.37-.27.3-1.04 1.02-1.04 2.5s1.07 2.91 1.22 3.11c.15.2 2.1 3.2 5.09 4.49.71.31 1.27.5 1.7.64.71.23 1.36.2 1.87.12.57-.08 1.77-.72 2.02-1.42.25-.7.25-1.3.17-1.42-.07-.13-.27-.2-.57-.35Z"/>
          </svg>
          <span>WhatsApp</span>
        </a>
      </div>

      <p className="copyright">© 2026 Bruno Toledo. Todos os direitos reservados.</p>
    </div>
  </footer>

  <a className="floating-contact" href="#contato" aria-label="Ir para a seção de contato">
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.4 8.4 0 0 1 3.8-.9H13a8.5 8.5 0 0 1 8 8v.5Z"/>
    </svg>
    <span>Contato</span>
  </a>

  </div>;
}
