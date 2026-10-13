import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createRequire } from 'node:module';
const require = createRequire(new URL('../.cache/db-validation/package.json', import.meta.url));
const { PGlite } = require('@electric-sql/pglite');
const db = new PGlite();
const adminA = '11111111-1111-4111-8111-111111111111';
const adminB = '22222222-2222-4222-8222-222222222222';
const clientA = '33333333-3333-4333-8333-333333333333';
const clientB = '44444444-4444-4444-8444-444444444444';
const stranger = '55555555-5555-4555-8555-555555555555';

before(async () => {
  await db.exec(`
    create role authenticated nologin;
    create role anon nologin;
    create schema auth;
    create table auth.users(id uuid primary key);
    create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
    grant usage on schema auth to authenticated, anon;
    grant execute on function auth.uid() to authenticated, anon;
    create table public.user_roles(id uuid default gen_random_uuid(), user_id uuid references auth.users, role text not null);
    alter table public.user_roles enable row level security;
    create policy self_roles on public.user_roles for select to authenticated using(user_id=auth.uid());
    grant select on public.user_roles to authenticated;
  `);
  for (const id of [adminA, adminB, clientA, clientB, stranger]) await db.query('insert into auth.users(id) values ($1)', [id]);
  for (const id of [adminA, adminB]) await db.query("insert into public.user_roles(user_id,role) values ($1,'admin')", [id]);
  await db.exec(fs.readFileSync(new URL('../supabase/migrations/20261013190000_cv_base.sql', import.meta.url), 'utf8'));
  await actor(adminA);
  await db.query('insert into public.cv_clientes(id,nome,auth_user_id) values ($1,$2,$3)', ['c1', 'Cliente A', clientA]);
  await db.query('insert into public.cv_cliente_detalhes(cliente_id,snapshot) values ($1,$2)', ['c1', { objetivo: 'privado' }]);
  await db.query('insert into public.cv_sessoes(id,cliente_id,data,notas) values ($1,$2,$3,$4)', ['s1','c1','2026-10-13T12:00:00Z','Anotação privada']);
  await db.query('insert into public.cv_portal_documentos(id,cliente_id,titulo,tipo,publicado,publicado_em) values ($1,$2,$3,$4,true,now())', ['d1','c1','Documento liberado','plano']);
  await db.query('insert into public.cv_portal_documentos(id,cliente_id,titulo,tipo) values ($1,$2,$3,$4)', ['d2','c1','Rascunho privado','plano']);
  await actor(adminB);
  await db.query('insert into public.cv_clientes(id,nome,auth_user_id) values ($1,$2,$3)', ['c1','Cliente B',clientB]);
  await db.query('insert into public.cv_clientes(id,nome) values ($1,$2)', ['so-b','Sem vínculo']);
  await db.query('insert into public.cv_portal_documentos(id,cliente_id,titulo,tipo,publicado,publicado_em) values ($1,$2,$3,$4,true,now())', ['d1','c1','Documento de B','plano']);
});
after(async () => { await db.close(); });
async function actor(uid, role = 'authenticated') {
  await db.exec('reset role');
  await db.query("select set_config('request.jwt.claim.sub', $1, false)", [uid]);
  await db.exec(`set role ${role === 'anon' ? 'anon' : 'authenticated'}`);
}

test('todas as tabelas cv têm RLS habilitado', async () => {
  await db.exec('reset role');
  const tables = await db.query("select relname, relrowsecurity from pg_class join pg_namespace n on n.oid=relnamespace where n.nspname='public' and relname like 'cv_%' and relkind='r'");
  assert.ok(tables.rows.length >= 9);
  assert.ok(tables.rows.every(row => row.relrowsecurity));
});

test('funções de acesso privilegiado ficam em schema privado e search_path fixo', async () => {
  await db.exec('reset role');
  const helpers = await db.query("select n.nspname, p.proconfig from pg_proc p join pg_namespace n on n.oid=p.pronamespace where p.prosecdef and n.nspname='private_cv'");
  assert.ok(helpers.rows.length > 0);
  assert.ok(helpers.rows.every(row => row.proconfig.some(value => value.startsWith('search_path='))));
});

test('administrador acessa somente seu dono, mesmo com IDs locais iguais', async () => {
  await actor(adminA);
  const result = await db.query('select nome from public.cv_clientes order by id');
  assert.deepEqual(result.rows, [{ nome: 'Cliente A' }]);
  await assert.rejects(db.query('insert into public.cv_leads(owner_id,id,nome) values ($1,$2,$3)', [adminB,'intruso','Não autorizado']), /row-level security/);
});

test('cliente lê seu cadastro e apenas documentos liberados para ele', async () => {
  await actor(clientA);
  assert.deepEqual((await db.query('select nome from public.cv_clientes')).rows, [{ nome: 'Cliente A' }]);
  assert.deepEqual((await db.query('select titulo from public.cv_portal_documentos')).rows, [{ titulo: 'Documento liberado' }]);
  assert.equal((await db.query('select * from public.cv_cliente_detalhes')).rows.length, 0);
  assert.equal((await db.query('select * from public.cv_sessoes')).rows.length, 0);
  await actor(clientB);
  assert.deepEqual((await db.query('select titulo from public.cv_portal_documentos')).rows, [{ titulo: 'Documento de B' }]);
});

test('cliente não vincula contas, publica, cria registros ou altera dados internos', async () => {
  await actor(clientA);
  assert.equal((await db.query('update public.cv_clientes set auth_user_id=$1 returning id', [stranger])).rows.length, 0);
  assert.equal((await db.query('update public.cv_portal_documentos set publicado=false returning id')).rows.length, 0);
  await assert.rejects(db.query('insert into public.cv_clientes(id,nome) values ($1,$2)', ['ileg','Tentativa']), /row-level security/);
  await assert.rejects(db.query('insert into public.cv_propostas(id,cliente_id) values ($1,$2)', ['ileg','c1']), /row-level security/);
});

test('usuário sem vínculo e visitante não acessam registros', async () => {
  await actor(stranger);
  assert.equal((await db.query('select * from public.cv_clientes')).rows.length, 0);
  assert.equal((await db.query('select * from public.cv_portal_documentos')).rows.length, 0);
  await actor('', 'anon');
  await assert.rejects(db.query('select * from public.cv_clientes'), /permission denied/);
  await assert.rejects(db.query('select private_cv.is_admin()'), /permission denied/);
});

test('FK composta impede referência a cliente de outro dono e constraints rejeitam JSON inválido', async () => {
  await actor(adminA);
  await assert.rejects(db.query('insert into public.cv_propostas(id,cliente_id) values ($1,$2)', ['p-err','so-b']), /foreign key/);
  await assert.rejects(db.query('insert into public.cv_disc_avaliacoes(id,cliente_id,data,perfil_natural,perfil_adaptado,payload_original) values ($1,$2,now(),$3,$4,$5)', ['disc-err','c1',[],{},{}]), /check constraint/);
  await assert.rejects(db.query('insert into public.cv_portal_documentos(id,cliente_id,titulo,tipo,publicado) values ($1,$2,$3,$4,true)', ['pub-err','c1','Sem revisão','plano']), /check constraint/);
});

test('retirar papel admin bloqueia escrita, mesmo mantendo o owner_id', async () => {
  await db.exec('reset role');
  await db.query("delete from public.user_roles where user_id=$1 and role='admin'", [adminB]);
  await actor(adminB);
  assert.equal((await db.query('select * from public.cv_leads')).rows.length, 0);
  await assert.rejects(db.query('insert into public.cv_leads(id,nome) values ($1,$2)', ['sem-papel','Tentativa']), /row-level security/);
});
