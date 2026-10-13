import { test } from 'node:test';
import assert from 'node:assert/strict';
import { analisarBackup, obterCopiaLocal } from '../src/lib/backup-audit.ts';

function backup(override = {}) {
  return JSON.stringify({ versao: 1, exportadoEm: '2026-10-13T12:00:00Z', registros: {
    'mentoria-store-v2': JSON.stringify({ clientes: [{ id: 'c1' }], sessoes: [{ id: 's1', clienteId: 'c1' }], leads: [] }),
    'mentoria-disc-v1': null, 'mentoria-disc-draft-v1': null, 'crescimento-propostas-v1': null,
    ...override,
  } });
}
test('lê o formato de exportação v1 e conta sem modificar o conteúdo', () => {
  const source = backup();
  assert.deepEqual(analisarBackup(source).contagens, { clientes: 1, sessoes: 1, leads: 0, disc: 0, propostas: 0, rascunhosDisc: 0 });
  assert.deepEqual(analisarBackup(source).avisos, []);
});
test('identifica vínculos ausentes e IDs duplicados sem descartar registros', () => {
  const result = analisarBackup(backup({ 'mentoria-disc-v1': JSON.stringify([{ id: 'a1', clienteId: 'ausente' }, { id: 'a1', clienteId: 'c1' }]) }));
  assert.equal(result.contagens.disc, 2);
  assert.equal(result.avisos.length, 2);
});
test('rejeita corrupção interna e formato externo inválido', () => {
  assert.throws(() => analisarBackup(backup({ 'mentoria-disc-v1': '{' })), /avaliações DISC/);
  assert.throws(() => analisarBackup('{'), /Arquivo inválido/);
  assert.throws(() => analisarBackup(backup({ 'mentoria-store-v2': JSON.stringify({ clientes: {}, sessoes: [], leads: [] }) })), /clientes, sessões e leads/);
});
test('recusa chaves externas inesperadas e arquivos grandes', () => {
  assert.throws(() => analisarBackup(backup({ 'auth-token': 'privado' })), /Arquivo inválido/);
  assert.throws(() => analisarBackup(' '.repeat(10 * 1024 * 1024 + 1)), /10 MB/);
});
test('compara IDs sem normalizar vínculos divergentes', () => {
  const result = analisarBackup(backup({ 'mentoria-store-v2': JSON.stringify({ clientes: [{ id: ' c1 ' }], sessoes: [{ id: 's1', clienteId: 'c1' }], leads: [] }) }));
  assert.equal(result.avisos.length, 1);
});
test('recupera alterações da sessão quando armazenamento está bloqueado', () => {
  const original = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: { getItem() { throw new Error('SecurityError'); } } });
  try {
    assert.throws(() => obterCopiaLocal(), /acessar os dados salvos/);
    const snapshot = obterCopiaLocal({ clientes: [{ id: 'novo' }], sessoes: [], leads: [] });
    assert.equal(analisarBackup(snapshot).contagens.clientes, 1);
    assert.ok(analisarBackup(snapshot).avisos.some(text => text.includes('incompleta')));
  } finally {
    if (original) Object.defineProperty(globalThis, 'localStorage', original);
    else delete globalThis.localStorage;
  }
});
