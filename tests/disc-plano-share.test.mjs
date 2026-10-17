import { test, expect } from "bun:test";
import { linkPlanoValido, planoAtualAprovado } from "../src/lib/disc-plano-share.ts";

test("o link mostra somente a versão atual aprovada, nunca o rascunho posterior", () => {
  expect(planoAtualAprovado([{ versao: 1, aprovado_em: "2026-10-16" }, { versao: 2, aprovado_em: "2026-10-17" }, { versao: 3, aprovado_em: null }])?.versao).toBe(2);
  expect(planoAtualAprovado([{ versao: 3, aprovado_em: null }])).toBeNull();
});
test("acesso individual revogado ou expirado não é válido", () => {
  const agora = Date.parse("2026-10-17T13:53:00Z");
  expect(linkPlanoValido({ revoked: false, expires_at: "2026-10-18T00:00:00Z" }, agora)).toBe(true);
  expect(linkPlanoValido({ revoked: true, expires_at: "2026-10-18T00:00:00Z" }, agora)).toBe(false);
  expect(linkPlanoValido({ revoked: false, expires_at: "2026-10-17T13:53:00Z" }, agora)).toBe(false);
});