export interface ClientePesquisavel {
  nome: string;
  email: string;
  telefone: string;
  objetivo: string;
  empresa?: string;
}

export function normalizarBusca(valor: string): string {
  return valor
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase("pt-BR")
    .trim();
}

/** Cada termo precisa existir em algum campo; números também buscam telefone sem máscara. */
export function correspondeBusca(cliente: ClientePesquisavel, busca: string): boolean {
  const texto = normalizarBusca(
    [cliente.nome, cliente.email, cliente.empresa, cliente.telefone, cliente.objetivo]
      .filter(Boolean)
      .join(" "),
  );
  const telefone = cliente.telefone.replace(/\D/g, "");
  const termos = normalizarBusca(busca)
    .replace(/\(\s*(\d+)\s*\)/g, "$1")
    .split(/\s+/)
    .filter(Boolean);
  return termos.every((termo) => {
    const digitos = termo.replace(/\D/g, "");
    return (
      texto.includes(termo) ||
      (/^[\d()+.-]+$/.test(termo) && digitos.length > 0 && telefone.includes(digitos))
    );
  });
}

export function numerosCadastroValidos(valor: number, sessoes: number): boolean {
  return (
    Number.isFinite(valor) &&
    valor >= 0 &&
    Number.isInteger(sessoes) &&
    sessoes >= 1 &&
    sessoes <= 60
  );
}
