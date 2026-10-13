import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

export type Plano = "Essencial" | "Avançado" | "Premium";
export type StatusCliente = "ativo" | "pausado" | "concluido";
export type StatusSessao = "agendada" | "realizada" | "cancelada";
export type EtapaLead =
  | "novo"
  | "contato"
  | "diagnostico"
  | "proposta"
  | "ganho"
  | "perdido";

export interface Cliente {
  id: string;
  nome: string;
  email: string;
  telefone: string;
  objetivo: string;
  plano: Plano;
  valorMensal: number;
  status: StatusCliente;
  inicio: string; // ISO date
  sessoesContratadas: number;
  fase?: number; // fase atual do método Crescimento de Verdade (1-5)
  empresa?: string;
}

export interface Sessao {
  id: string;
  clienteId: string;
  data: string; // ISO datetime
  duracao: number; // minutos
  tema: string;
  status: StatusSessao;
  notas?: string;
}

export interface Lead {
  id: string;
  nome: string;
  empresa: string;
  email: string;
  telefone: string;
  origem: string;
  etapa: EtapaLead;
  valorPotencial: number;
  ultimoContato: string; // ISO date
  observacao?: string;
}

interface Store {
  erroArmazenamento: string | null;
  tipoErroArmazenamento: "leitura" | "gravacao" | null;
  clientes: Cliente[];
  sessoes: Sessao[];
  leads: Lead[];
  addCliente: (c: Omit<Cliente, "id">) => void;
  updateCliente: (id: string, patch: Partial<Cliente>) => void;
  removeCliente: (id: string) => void;
  addSessao: (s: Omit<Sessao, "id">) => void;
  updateSessao: (id: string, patch: Partial<Sessao>) => void;
  removeSessao: (id: string) => void;
  addLead: (l: Omit<Lead, "id">) => void;
  updateLead: (id: string, patch: Partial<Lead>) => void;
  removeLead: (id: string) => void;
  converterLead: (id: string) => void;
  clienteById: (id: string) => Cliente | undefined;
}

const uid = () => Math.random().toString(36).slice(2, 10);

function dias(offset: number, hora: number) {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  d.setHours(hora, 0, 0, 0);
  return d.toISOString();
}

const dataDias = (offset: number) => dias(offset, 12).slice(0, 10);

export const ETAPAS: { id: EtapaLead; label: string }[] = [
  { id: "novo", label: "Novo lead" },
  { id: "contato", label: "Em contato" },
  { id: "diagnostico", label: "Diagnóstico" },
  { id: "proposta", label: "Proposta" },
  { id: "ganho", label: "Ganho" },
  { id: "perdido", label: "Perdido" },
];

const CLIENTES_SEED: Cliente[] = [
  { id: "c1", nome: "Marina Alves", empresa: "Studio Flow", email: "marina@studioflow.com", telefone: "(85) 99812-4410", objetivo: "Escalar consultoria para 30k/mês", plano: "Premium", valorMensal: 2400, status: "ativo", inicio: "2026-02-10", sessoesContratadas: 12, fase: 4 },
  { id: "c2", nome: "Rafael Duarte", empresa: "Duarte Tech", email: "rafael.duarte@gmail.com", telefone: "(11) 98421-7733", objetivo: "Transição de carreira para produto", plano: "Avançado", valorMensal: 1500, status: "ativo", inicio: "2026-04-02", sessoesContratadas: 8, fase: 2 },
  { id: "c3", nome: "Juliana Prado", empresa: "Prado Design", email: "ju@pradodesign.com.br", telefone: "(21) 99700-1122", objetivo: "Posicionamento e precificação", plano: "Essencial", valorMensal: 890, status: "pausado", inicio: "2026-01-15", sessoesContratadas: 6, fase: 1 },
  { id: "c4", nome: "Tiago Menezes", empresa: "Norte Log", email: "tiago@nortelog.com", telefone: "(48) 99133-0087", objetivo: "Estruturar time comercial", plano: "Avançado", valorMensal: 1500, status: "ativo", inicio: "2026-05-20", sessoesContratadas: 10, fase: 2 },
  { id: "c5", nome: "Camila Rocha", empresa: "Rocha Mentoria", email: "camila.rocha@outlook.com", telefone: "(31) 98800-4512", objetivo: "Lançar mentoria própria", plano: "Premium", valorMensal: 2400, status: "concluido", inicio: "2025-11-03", sessoesContratadas: 12, fase: 5 },
  { id: "c6", nome: "Bruno Toledo Fontes", empresa: "Toledo Engenharia", email: "toledofb@hotmail.com", telefone: "(85) 99444-2201", objetivo: "Reestruturar operação e acelerar faturamento", plano: "Premium", valorMensal: 3200, status: "ativo", inicio: "2026-06-01", sessoesContratadas: 16, fase: 1 },
  { id: "c7", nome: "Patrícia Lemos", empresa: "Lemos Odonto", email: "patricia@lemosodonto.com", telefone: "(62) 98122-3390", objetivo: "Aumentar ticket médio da clínica", plano: "Avançado", valorMensal: 1500, status: "ativo", inicio: "2026-03-18", sessoesContratadas: 10, fase: 3 },
  { id: "c8", nome: "Eduardo Nakamura", empresa: "NK Automação", email: "edu@nkautomacao.com.br", telefone: "(41) 99655-8890", objetivo: "Separar PF/PJ e organizar caixa", plano: "Premium", valorMensal: 2400, status: "ativo", inicio: "2026-04-25", sessoesContratadas: 12, fase: 3 },
  { id: "c9", nome: "Larissa Coutinho", empresa: "Coutinho Moda", email: "larissa@coutinhomoda.com", telefone: "(81) 99012-7745", objetivo: "Reduzir custo fixo e reter time", plano: "Essencial", valorMensal: 890, status: "ativo", inicio: "2026-06-12", sessoesContratadas: 6, fase: 1 },
  { id: "c10", nome: "Felipe Andrade", empresa: "Andrade Fitness", email: "felipe@andradefit.com", telefone: "(19) 98777-3320", objetivo: "Abrir segunda unidade com lucro", plano: "Avançado", valorMensal: 1500, status: "ativo", inicio: "2026-05-05", sessoesContratadas: 10, fase: 4 },
  { id: "c11", nome: "Sofia Bertoldi", empresa: "Bertoldi Advocacia", email: "sofia@bertoldiadv.com.br", telefone: "(51) 99320-1187", objetivo: "Previsibilidade de receita", plano: "Premium", valorMensal: 2400, status: "ativo", inicio: "2026-02-27", sessoesContratadas: 12, fase: 5 },
  { id: "c12", nome: "Gustavo Pires", empresa: "Pires Alimentos", email: "gustavo@piresalimentos.com", telefone: "(71) 98444-6612", objetivo: "Sair do operacional do dia a dia", plano: "Avançado", valorMensal: 1500, status: "pausado", inicio: "2026-01-08", sessoesContratadas: 8, fase: 2 },
];

const temas = [
  "Revisão de funil de vendas",
  "Mapa de gargalos operacionais",
  "Plano de pró-labore",
  "Estrutura de time e organograma",
  "Precificação e margem",
  "Rotina de prospecção ativa",
  "Retenção de talentos (Maslow)",
  "Fluxo de caixa e lucro real",
  "Conexões estratégicas",
  "Check-in de lucratividade",
];

function gerarSessoes(): Sessao[] {
  const out: Sessao[] = [];
  let n = 1;
  // histórico dos últimos 90 dias
  CLIENTES_SEED.forEach((c, ci) => {
    const total = c.status === "concluido" ? 10 : 4 + (ci % 5);
    for (let i = 0; i < total; i++) {
      const offset = -(2 + i * 6 + (ci % 4) * 2);
      out.push({
        id: `h${n++}`,
        clienteId: c.id,
        data: dias(offset, 9 + ((ci + i) % 8)),
        duracao: i % 3 === 0 ? 45 : 60,
        tema: temas[(ci + i) % temas.length]!,
        status: (ci + i) % 9 === 0 ? "cancelada" : "realizada",
        ...(i % 3 === 0 ? { notas: "Metas revisadas e próximos passos definidos." } : {}),
      });
    }
  });
  // agenda futura
  const futuros = CLIENTES_SEED.filter((c) => c.status === "ativo");
  futuros.forEach((c, i) => {
    out.push({
      id: `f${n++}`,
      clienteId: c.id,
      data: dias(Math.floor(i / 2), 9 + (i % 8)),
      duracao: 60,
      tema: temas[i % temas.length]!,
      status: "agendada",
    });
    out.push({
      id: `f${n++}`,
      clienteId: c.id,
      data: dias(7 + Math.floor(i / 2), 10 + (i % 7)),
      duracao: 60,
      tema: temas[(i + 3) % temas.length]!,
      status: "agendada",
    });
  });
  return out.sort((a, b) => +new Date(a.data) - +new Date(b.data));
}

const SESSOES_SEED: Sessao[] = gerarSessoes();

const LEADS_SEED: Lead[] = [
  { id: "l1", nome: "Renata Vasques", empresa: "Vasques Contabilidade", email: "renata@vasquescont.com", telefone: "(85) 99123-4400", origem: "Indicação", etapa: "novo", valorPotencial: 2400, ultimoContato: dataDias(-1) },
  { id: "l2", nome: "Marcos Salles", empresa: "Salles Transportes", email: "marcos@sallestransp.com", telefone: "(11) 97788-1230", origem: "Instagram", etapa: "novo", valorPotencial: 1500, ultimoContato: dataDias(-2) },
  { id: "l3", nome: "Isabela Cunha", empresa: "Cunha Estética", email: "isabela@cunhaestetica.com", telefone: "(31) 98123-7788", origem: "Palestra", etapa: "contato", valorPotencial: 1500, ultimoContato: dataDias(-3), observacao: "Pediu case de clínica." },
  { id: "l4", nome: "André Beltrão", empresa: "Beltrão Construções", email: "andre@beltraoconst.com", telefone: "(81) 99444-2255", origem: "LinkedIn", etapa: "contato", valorPotencial: 3200, ultimoContato: dataDias(-4) },
  { id: "l5", nome: "Carolina Mesquita", empresa: "Mesquita Pet", email: "carol@mesquitapet.com", telefone: "(48) 98800-6611", origem: "Indicação", etapa: "diagnostico", valorPotencial: 2400, ultimoContato: dataDias(-2), observacao: "Diagnóstico marcado para sexta." },
  { id: "l6", nome: "Henrique Sales", empresa: "HS Distribuidora", email: "henrique@hsdist.com.br", telefone: "(62) 99777-9012", origem: "Google", etapa: "diagnostico", valorPotencial: 2400, ultimoContato: dataDias(-5) },
  { id: "l7", nome: "Vanessa Lopes", empresa: "Lopes Eventos", email: "vanessa@lopeseventos.com", telefone: "(21) 98555-3311", origem: "Instagram", etapa: "proposta", valorPotencial: 3200, ultimoContato: dataDias(-1), observacao: "Proposta Premium enviada." },
  { id: "l8", nome: "Otávio Ramires", empresa: "Ramires Agro", email: "otavio@ramiresagro.com", telefone: "(65) 99622-4477", origem: "Indicação", etapa: "proposta", valorPotencial: 2400, ultimoContato: dataDias(-6) },
  { id: "l9", nome: "Débora Lins", empresa: "Lins Farma", email: "debora@linsfarma.com.br", telefone: "(71) 98211-9900", origem: "Evento", etapa: "ganho", valorPotencial: 1500, ultimoContato: dataDias(-8) },
  { id: "l10", nome: "Paulo Kraemer", empresa: "Kraemer Metais", email: "paulo@kraemermetais.com", telefone: "(51) 99700-2233", origem: "Google", etapa: "perdido", valorPotencial: 1500, ultimoContato: dataDias(-14), observacao: "Sem orçamento neste semestre." },
];

const StoreContext = createContext<Store | null>(null);

const KEY = "mentoria-store-v2";

export function MentoriaProvider({ children }: { children: ReactNode }) {
  const [clientes, setClientes] = useState<Cliente[]>(CLIENTES_SEED);
  const [sessoes, setSessoes] = useState<Sessao[]>(SESSOES_SEED);
  const [leads, setLeads] = useState<Lead[]>(LEADS_SEED);
  const [carregado, setCarregado] = useState(false);
  const [erroArmazenamento, setErroArmazenamento] = useState<string | null>(null);
  const [tipoErroArmazenamento, setTipoErroArmazenamento] = useState<"leitura" | "gravacao" | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (!parsed || !Array.isArray(parsed.clientes) || !Array.isArray(parsed.sessoes) || !Array.isArray(parsed.leads)) throw new Error("Formato inválido");
        if (parsed.clientes) setClientes(parsed.clientes);
        if (parsed.sessoes) setSessoes(parsed.sessoes);
        if (parsed.leads) setLeads(parsed.leads);
      }
    } catch {
      setErroArmazenamento("Os dados locais não puderam ser lidos. Exporte a cópia original e confira em Dados antes de continuar. As alterações desta sessão não serão salvas.");
      setTipoErroArmazenamento("leitura");
    } finally {
      setCarregado(true);
    }
  }, []);

  useEffect(() => {
    if (!carregado || erroArmazenamento) return;
    try {
      localStorage.setItem(KEY, JSON.stringify({ clientes, sessoes, leads }));
    } catch {
      setErroArmazenamento("Não foi possível salvar no navegador. Use Exportar alterações da sessão antes de sair para preservar a gestão atual.");
      setTipoErroArmazenamento("gravacao");
    }
  }, [clientes, sessoes, leads, carregado, erroArmazenamento]);

  const value = useMemo<Store>(
    () => ({
      erroArmazenamento,
      tipoErroArmazenamento,
      clientes,
      sessoes,
      leads,
      addCliente: (c) => setClientes((prev) => [{ ...c, id: uid() }, ...prev]),
      updateCliente: (id, patch) =>
        setClientes((prev) => prev.map((c) => (c.id === id ? { ...c, ...patch } : c))),
      removeCliente: (id) => {
        setClientes((prev) => prev.filter((c) => c.id !== id));
        setSessoes((prev) => prev.filter((s) => s.clienteId !== id));
      },
      addSessao: (s) => setSessoes((prev) => [...prev, { ...s, id: uid() }]),
      updateSessao: (id, patch) =>
        setSessoes((prev) => prev.map((s) => (s.id === id ? { ...s, ...patch } : s))),
      removeSessao: (id) => setSessoes((prev) => prev.filter((s) => s.id !== id)),
      addLead: (l) => setLeads((prev) => [{ ...l, id: uid() }, ...prev]),
      updateLead: (id, patch) =>
        setLeads((prev) => prev.map((l) => (l.id === id ? { ...l, ...patch } : l))),
      removeLead: (id) => setLeads((prev) => prev.filter((l) => l.id !== id)),
      converterLead: (id) => {
        const lead = leads.find((l) => l.id === id);
        if (!lead || lead.etapa === "ganho") return;
        setLeads((prev) => prev.map((l) => (l.id === id ? { ...l, etapa: "ganho" } : l)));
        setClientes((prev) => [
          {
            id: uid(),
            nome: lead.nome,
            empresa: lead.empresa,
            email: lead.email,
            telefone: lead.telefone,
            objetivo: lead.observacao || "Diagnóstico inicial do método",
            plano: lead.valorPotencial >= 2400 ? "Premium" : lead.valorPotencial >= 1500 ? "Avançado" : "Essencial",
            valorMensal: lead.valorPotencial,
            status: "ativo",
            inicio: new Date().toISOString().slice(0, 10),
            sessoesContratadas: 8,
            fase: 1,
          },
          ...prev,
        ]);
      },
      clienteById: (id) => clientes.find((c) => c.id === id),
    }),
    [clientes, sessoes, leads, erroArmazenamento, tipoErroArmazenamento],
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useMentoria() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useMentoria deve ser usado dentro de MentoriaProvider");
  return ctx;
}

export const moeda = (v: number) =>
  v.toLocaleString("pt-BR", { style: "currency", currency: "BRL", minimumFractionDigits: 2, maximumFractionDigits: 2 });
