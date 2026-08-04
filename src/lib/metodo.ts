export interface Ferramenta {
  nome: string;
  paraQue: string;
  comoUsar: string;
}

export interface Fase {
  numero: number;
  titulo: string;
  promessa: string;
  virada: string;
  descricao: string;
  entregaveis: string[];
  ferramentas: Ferramenta[];
}

export const METODO = {
  nome: "Crescimento de Verdade",
  subtitulo:
    "Acelere seu faturamento e organize sua operação através de uma reestruturação estratégica e prática.",
  criadoPor: "Escale com Max",
} as const;

export const FASES: Fase[] = [
  {
    numero: 1,
    titulo: "Mapeamento do Caos",
    promessa:
      "Identificar e decifrar todos os gargalos ocultos que impedem o crescimento imediato.",
    virada: "Da confusão operacional para a clareza absoluta sobre o que está errado.",
    descricao:
      "Antes de construir, é preciso limpar o terreno. Mergulhe na estrutura atual para identificar onde o dinheiro e o tempo estão sendo desperdiçados em processos falhos ou pessoas desalinhadas.",
    entregaveis: [
      "Relatório de Gargalos Críticos (PPM)",
      "Mapa de Calor Operacional",
      "Matriz de Priorização de Problemas (GUT)",
    ],
    ferramentas: [
      {
        nome: "Mapa de Processos As-Is",
        paraQue: "Visualizar o fluxo atual de trabalho e identificar redundâncias.",
        comoUsar: "Listar todas as tarefas e identificar quem faz o que e onde o processo trava.",
      },
      {
        nome: "Auditoria de Performance Individual",
        paraQue: "Validar se as pessoas certas estão nos lugares certos.",
        comoUsar: "Entrevistas individuais focadas em resultados e entrega técnica.",
      },
      {
        nome: "Inventário de Eficiência de Materiais",
        paraQue: "Reduzir desperdícios técnicos e de ferramentas subutilizadas.",
        comoUsar: "Listar todos os insumos e ferramentas utilizados e seu custo-benefício real.",
      },
    ],
  },
  {
    numero: 2,
    titulo: "Reconstrução Operacional",
    promessa: "Estruturar uma operação enxuta, eficiente e pronta para a escala.",
    virada: "De uma equipe sobrecarregada para uma operação fluida e profissional.",
    descricao:
      "O foco aqui é a coragem operacional. É o momento de executar os cortes necessários e profissionalizar a estrutura, garantindo que o negócio rode sem depender da microgestão constante.",
    entregaveis: [
      "Novo Organograma Funcional",
      "Contratos de Terceirização Revisados",
      "Guia de Alinhamento de Expectativas (Time)",
    ],
    ferramentas: [
      {
        nome: "Matriz de Decisão de Staff (Corte/Fica)",
        paraQue: "Saneamento imediato da folha de pagamento e cultura.",
        comoUsar:
          "Aplicar demissão rápida para quem não performa e contratação lenta para posições chave.",
      },
      {
        nome: "Protocolo de Terceirização Estratégica",
        paraQue: "Reduzir custos fixos e aumentar a agilidade operacional.",
        comoUsar: "Definir quais processos core ficam internos e quais periféricos serão delegados.",
      },
      {
        nome: "Script de Alinhamento de Diretrizes",
        paraQue: "Sincronizar o time com a nova visão de crescimento.",
        comoUsar: "Reuniões curtas com pauta rígida para garantir que todos saibam o que entregar.",
      },
    ],
  },
  {
    numero: 3,
    titulo: "Arte de Desapegar",
    promessa: "Limpar as finanças pessoais do negócio e garantir a sobrevivência do caixa.",
    virada: "De uma empresa que paga contas pessoais para um negócio que gera patrimônio.",
    descricao:
      "Muitas vezes o negócio não cresce porque a pessoa física o consome. Esta fase foca na educação financeira e no desapego de gastos que sufocam o capital de giro.",
    entregaveis: [
      "Planilha de Separação Patrimonial PF/PJ",
      "Relatório de 'Drenos Invisíveis' de Caixa",
      "Planejamento de Pró-labore Blindado",
    ],
    ferramentas: [
      {
        nome: "Raio-X de Retiradas Indevidas",
        paraQue: "Identificar onde a vida pessoal está minando o financeiro do negócio.",
        comoUsar: "Rastrear todas as transferências da PJ para a PF e classificar o que é excesso.",
      },
      {
        nome: "Política de Pró-labore Saudável",
        paraQue: "Garantir que a empresa retenha lucro para reinvestimento.",
        comoUsar: "Definir valor fixo de retirada baseado na saúde do caixa e não no desejo pessoal.",
      },
      {
        nome: "Mentalidade de Equity vs. Consumo",
        paraQue: "Mudar a visão da pessoa empreendedora sobre o lucro.",
        comoUsar: "Sessão de conscientização sobre patrimônio empresarial versus ostentação imediata.",
      },
    ],
  },
  {
    numero: 4,
    titulo: "Investimentos Inteligentes",
    promessa: "Utilizar o recurso financeiro e humano para potencializar a vantagem competitiva.",
    virada: "De gastos aleatórios para investimentos que geram retenção e eficiência.",
    descricao:
      "Crescer exige inteligência no uso do lucro. Invista em tecnologias que aceleram processos e em pessoas que são o motor da empresa, usando a psicologia para manter os melhores por perto.",
    entregaveis: [
      "Plano de Benefícios por Performance",
      "Mapa de Retenção de Talentos (Maslow)",
      "Roadmap de Atualização Tecnológica",
    ],
    ferramentas: [
      {
        nome: "Pirâmide de Maslow Corporativa",
        paraQue: "Criar planos de retenção personalizados e eficazes.",
        comoUsar:
          "Identificar necessidades básicas, de segurança e de reconhecimento de cada pessoa chave.",
      },
      {
        nome: "Auditoria de Stack Tecnológica",
        paraQue: "Garantir que cada real investido em tecnologia gere retorno em tempo.",
        comoUsar: "Selecionar softwares de CRM e gestão que eliminem o trabalho manual.",
      },
      {
        nome: "Plano de Incentivos Meritocráticos",
        paraQue: "Engajar o time nos resultados de crescimento de verdade.",
        comoUsar: "Criar bônus vinculados diretamente ao atingimento de metas de lucro.",
      },
    ],
  },
  {
    numero: 5,
    titulo: "Resgate Seu Crescimento",
    promessa:
      "Acelerar o faturamento e consolidar o lucro através de movimentos estratégicos de mercado.",
    virada: "De uma empresa estagnada para um negócio em plena expansão e alta lucratividade.",
    descricao:
      "A fase final é sobre expansão: colocar o negócio no mercado com força, buscar parcerias estratégicas, aumentar o volume de vendas e garantir que o lucro final suba exponencialmente.",
    entregaveis: [
      "Agenda de Conexões de Poder",
      "Plano Semanal de Vendas Ativas",
      "Dossiê de Fluxo de Caixa e Lucro Real",
    ],
    ferramentas: [
      {
        nome: "Mapa de Networking de Alto Impacto",
        paraQue: "Gerar oportunidades de escala através de parcerias e visitas.",
        comoUsar: "Mapear e agendar reuniões com os 5 principais players que aceleram o negócio.",
      },
      {
        nome: "Funil de Vendas de Resgate Prático",
        paraQue: "Aumentar o faturamento no curto prazo com foco em caixa rápido.",
        comoUsar: "Criar rotina de prospecção e fechamento focada em produtos de alta margem.",
      },
      {
        nome: "Dashboard de Crescimento Real",
        paraQue: "Monitorar o sucesso das estratégias e ajustar a rota de expansão.",
        comoUsar: "Revisar semanalmente a margem de contribuição e o lucro líquido.",
      },
    ],
  },
];

export const CHECKLIST = [
  "Mapear todos os gargalos de pessoas, processos e materiais.",
  "Executar o plano de demissões e contratações estratégicas.",
  "Separar rigidamente as contas PF e PJ e identificar drenos financeiros.",
  "Implementar a Pirâmide de Retenção de Talentos baseada em Maslow.",
  "Desenvolver o Plano de Ação Semanal de Vendas.",
  "Realizar as 3 visitas estratégicas de expansão.",
  "Revisar o fluxo de caixa para garantir a meta de lucro estabelecida.",
];

export const CANVAS: { titulo: string; texto: string }[] = [
  {
    titulo: "Público",
    texto:
      "Empreendedores que faturam mas estão presos no caos operacional e financeiro do próprio negócio.",
  },
  {
    titulo: "Promessa",
    texto:
      "Dominar estratégias de crescimento, organizar a operação e construir um plano prático de vendas.",
  },
  {
    titulo: "Dores",
    texto:
      "Caos operacional, confusão entre PF e PJ, rotatividade de talentos e estagnação de faturamento.",
  },
  {
    titulo: "Transformação",
    texto: "Do caos e estagnação para uma operação lucrativa, organizada e em expansão estratégica.",
  },
  {
    titulo: "Entregáveis",
    texto:
      "Dossiê de reestruturação, Manual de Cultura, Planejamento de Vendas e Fluxo de Caixa Otimizado.",
  },
  {
    titulo: "Diferencial",
    texto:
      "Reestruturação operacional profunda com psicologia de retenção e conexões de alto nível.",
  },
];

export const OITENTA_VINTE = [
  "Eliminação de gargalos ocultos (Fase 1).",
  "Separação financeira PF/PJ para proteção de caixa (Fase 3).",
  "Retenção de talentos via Maslow para estabilidade (Fase 4).",
  "Foco obsessivo em conexões chave para expansão (Fase 5).",
];

export const RECOMENDACOES = [
  "Estabeleça marcos de 'Check-in de Lucratividade' entre as fases para não perder margem na transição.",
  "Use o Dossiê de Direcionamento como documento vivo, atualizado a cada fase concluída.",
  "Implemente 'Reuniões de Alinhamento Rápido' (daily/weekly) logo na Fase 02.",
  "Crie um 'Conselho de Saída' na Fase 03 para validar retiradas da pessoa física.",
];
