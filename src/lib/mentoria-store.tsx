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

interface Store {
  clientes: Cliente[];
  sessoes: Sessao[];
  addCliente: (c: Omit<Cliente, "id">) => void;
  updateCliente: (id: string, patch: Partial<Cliente>) => void;
  removeCliente: (id: string) => void;
  addSessao: (s: Omit<Sessao, "id">) => void;
  updateSessao: (id: string, patch: Partial<Sessao>) => void;
  removeSessao: (id: string) => void;
  clienteById: (id: string) => Cliente | undefined;
}

const uid = () => Math.random().toString(36).slice(2, 10);

function dias(offset: number, hora: number) {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  d.setHours(hora, 0, 0, 0);
  return d.toISOString();
}

const CLIENTES_SEED: Cliente[] = [
  {
    id: "c1",
    nome: "Marina Alves",
    email: "marina@studioflow.com",
    telefone: "(85) 99812-4410",
    objetivo: "Escalar consultoria para 30k/mês",
    plano: "Premium",
    valorMensal: 2400,
    status: "ativo",
    inicio: "2026-02-10",
    sessoesContratadas: 12,
  },
  {
    id: "c2",
    nome: "Rafael Duarte",
    email: "rafael.duarte@gmail.com",
    telefone: "(11) 98421-7733",
    objetivo: "Transição de carreira para produto",
    plano: "Avançado",
    valorMensal: 1500,
    status: "ativo",
    inicio: "2026-04-02",
    sessoesContratadas: 8,
  },
  {
    id: "c3",
    nome: "Juliana Prado",
    email: "ju@pradodesign.com.br",
    telefone: "(21) 99700-1122",
    objetivo: "Posicionamento e precificação",
    plano: "Essencial",
    valorMensal: 890,
    status: "pausado",
    inicio: "2026-01-15",
    sessoesContratadas: 6,
  },
  {
    id: "c4",
    nome: "Tiago Menezes",
    email: "tiago@nortelog.com",
    telefone: "(48) 99133-0087",
    objetivo: "Estruturar time comercial",
    plano: "Avançado",
    valorMensal: 1500,
    status: "ativo",
    inicio: "2026-05-20",
    sessoesContratadas: 10,
  },
  {
    id: "c5",
    nome: "Camila Rocha",
    email: "camila.rocha@outlook.com",
    telefone: "(31) 98800-4512",
    objetivo: "Lançar mentoria própria",
    plano: "Premium",
    valorMensal: 2400,
    status: "concluido",
    inicio: "2025-11-03",
    sessoesContratadas: 12,
  },
];

const SESSOES_SEED: Sessao[] = [
  { id: "s1", clienteId: "c1", data: dias(0, 9), duracao: 60, tema: "Revisão de funil de vendas", status: "agendada" },
  { id: "s2", clienteId: "c2", data: dias(0, 14), duracao: 45, tema: "Plano de estudos e portfólio", status: "agendada" },
  { id: "s3", clienteId: "c4", data: dias(1, 10), duracao: 60, tema: "Metas do time comercial", status: "agendada" },
  { id: "s4", clienteId: "c1", data: dias(3, 16), duracao: 60, tema: "Precificação premium", status: "agendada" },
  { id: "s5", clienteId: "c2", data: dias(-2, 11), duracao: 45, tema: "Diagnóstico inicial", status: "realizada", notas: "Definimos 3 metas para 60 dias." },
  { id: "s6", clienteId: "c3", data: dias(-5, 15), duracao: 60, tema: "Mapa de oferta", status: "realizada", notas: "Cliente vai revisar tabela de preços." },
  { id: "s7", clienteId: "c4", data: dias(-8, 9), duracao: 60, tema: "Kickoff", status: "realizada" },
  { id: "s8", clienteId: "c3", data: dias(-12, 17), duracao: 45, tema: "Follow-up", status: "cancelada" },
  { id: "s9", clienteId: "c1", data: dias(-15, 9), duracao: 60, tema: "Rotina de prospecção", status: "realizada" },
  { id: "s10", clienteId: "c5", data: dias(-22, 13), duracao: 60, tema: "Encerramento do ciclo", status: "realizada", notas: "Meta de faturamento atingida." },
];

const StoreContext = createContext<Store | null>(null);

const KEY = "mentoria-store-v1";

export function MentoriaProvider({ children }: { children: ReactNode }) {
  const [clientes, setClientes] = useState<Cliente[]>(CLIENTES_SEED);
  const [sessoes, setSessoes] = useState<Sessao[]>(SESSOES_SEED);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed.clientes) setClientes(parsed.clientes);
        if (parsed.sessoes) setSessoes(parsed.sessoes);
      }
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify({ clientes, sessoes }));
    } catch {
      /* ignore */
    }
  }, [clientes, sessoes]);

  const value = useMemo<Store>(
    () => ({
      clientes,
      sessoes,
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
      clienteById: (id) => clientes.find((c) => c.id === id),
    }),
    [clientes, sessoes],
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useMentoria() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useMentoria deve ser usado dentro de MentoriaProvider");
  return ctx;
}

export const moeda = (v: number) =>
  v.toLocaleString("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 });
