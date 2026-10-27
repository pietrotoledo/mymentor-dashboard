import { test } from 'node:test';
import assert from 'node:assert/strict';
import { conviteParaAnalise, mesclarAnalisesDisc } from '../src/lib/disc-convites.ts';

const convite = {
  id: 'teste-1', cliente_id: 'cliente-remoto', cliente_nome: 'Cliente de teste', owner_id: 'mentor',
  token: 'a'.repeat(64), status: 'respondido', created_at: '2026-10-26T12:00:00Z', respondido_em: '2026-10-27T12:00:00Z',
  respostas: Array.from({ length: 24 }, (_, i) => ({ bloco: i + 1, mais: 'A', menos: 'B' })),
  perfil_natural: { D: 67, I: 86, S: 37, C: 75 }, perfil_adaptado: { D: 48, I: 82, S: 38, C: 55 },
};

test('resultado recebido conserva vínculo e respostas sem depender de cadastro local', () => {
  const a = conviteParaAnalise(convite);
  assert.equal(a.clienteId, 'cliente-remoto');
  assert.equal(a.id, convite.id);
  assert.equal(a.data, convite.respondido_em);
  assert.equal(a.respostas.length, 24);
  assert.deepEqual(a.respostas[23], { questao: 24, mais: 'A', menos: 'B' });
  assert.deepEqual(a.resultado.natural, convite.perfil_natural);
  assert.equal(a.resultado.predominante, 'I');
});

test('pendências e resultados incompletos não são anunciados como recebidos', () => {
  for (const patch of [
    { status: 'pendente' }, { respondido_em: null }, { perfil_natural: null },
    { perfil_adaptado: { D: 101, I: 2, S: 3, C: 4 } },
    { respostas: convite.respostas.slice(1) }, { respostas: [{ bloco: 1, mais: 'A', menos: 'A' }] },
  ]) assert.equal(conviteParaAnalise({ ...convite, ...patch }), null);
});

test('atualizações repetidas não duplicam histórico e preservam anotações sem sobrescrever o original da nuvem', () => {
  const remoto = conviteParaAnalise(convite);
  const local = { ...remoto, leituraConsultor: 'Observação preservada', relatorio: '{"resumo":"salvo"}', resultado: { ...remoto.resultado, natural: { D: 0, I: 0, S: 0, C: 0 } } };
  const primeira = mesclarAnalisesDisc([local], [remoto]);
  const segunda = mesclarAnalisesDisc(primeira, [remoto]);
  assert.equal(segunda.length, 1);
  assert.equal(segunda[0].leituraConsultor, local.leituraConsultor);
  assert.equal(segunda[0].relatorio, local.relatorio);
  assert.deepEqual(segunda[0].resultado.natural, convite.perfil_natural);
});

test('um navegador sem cache reconstrói os resultados recebidos e separa os clientes', () => {
  const a = conviteParaAnalise(convite);
  const b = conviteParaAnalise({ ...convite, id: 'teste-2', cliente_id: 'outro-cliente', respondido_em: '2026-10-27T13:00:00Z' });
  const historico = mesclarAnalisesDisc([], [a, b]);
  assert.equal(historico.length, 2);
  assert.equal(historico[0].id, 'teste-2');
  assert.equal(historico.filter(a => a.clienteId === 'cliente-remoto').length, 1);
});
