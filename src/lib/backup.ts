import { obterCopiaLocal } from "@/lib/backup-audit";

export function exportarBackupLocal(gestaoAtual?: Parameters<typeof obterCopiaLocal>[0]) {
  const blob = new Blob([obterCopiaLocal(gestaoAtual)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `crescimento-${gestaoAtual ? "sessao" : "backup"}-${new Date().toISOString().slice(0, 10)}.json`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
