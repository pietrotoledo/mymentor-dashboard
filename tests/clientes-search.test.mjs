import { test } from "node:test";
import assert from "node:assert/strict";
import { correspondeBusca, numerosCadastroValidos } from "../src/lib/clientes-search.ts";

const cliente = {
  nome: "Patrícia Lemos",
  email: "patricia@clinica.com",
  empresa: "Clínica Saúde",
  telefone: "(62) 98122-3390",
  objetivo: "Organizar operação",
};

test("busca ignora acentos e caixa em todos os campos", () => {
  for (const q of ["PATRICIA", "clinica saude", "OPERACAO", "patricia@clinica.com"])
    assert.equal(correspondeBusca(cliente, q), true);
});
test("termos precisam combinar e podem estar em campos diferentes", () => {
  assert.equal(correspondeBusca(cliente, "lemos saude operacao"), true);
  assert.equal(correspondeBusca(cliente, "lemos inexistente"), false);
  assert.equal(correspondeBusca(cliente, "  "), true);
});
test("encontra telefone com e sem máscara", () => {
  for (const q of ["62981223390", "(62) 98122-3390", "981223390", "patricia 3390"])
    assert.equal(correspondeBusca(cliente, q), true);
  assert.equal(correspondeBusca(cliente, "111111111"), false);
});
test("empresa ausente não impede pesquisa", () =>
  assert.equal(correspondeBusca({ ...cliente, empresa: undefined }, "lemos"), true));
test("valida limites financeiros e sessões sem aceitar NaN, infinito ou frações", () => {
  assert.equal(numerosCadastroValidos(0, 1), true);
  assert.equal(numerosCadastroValidos(2400, 60), true);
  for (const [valor, sessoes] of [
    [NaN, 8],
    [Infinity, 8],
    [-1, 8],
    [100, 0],
    [100, 61],
    [100, 1.5],
    [100, NaN],
  ])
    assert.equal(numerosCadastroValidos(valor, sessoes), false);
});
