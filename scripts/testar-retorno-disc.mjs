import { chromium, expect as baseExpect } from '@playwright/test';
import { createClient } from '@supabase/supabase-js';
import { loadEnv } from 'vite';
import fs from 'node:fs/promises';
import crypto from 'node:crypto';

// Explicit opt-in: creates exactly one synthetic invitation and removes it in finally.
if (process.env.DISC_LIVE_TEST !== '1') throw new Error('Defina DISC_LIVE_TEST=1 para testar com um convite temporário na nuvem.');
const baseURL = process.env.PLAYWRIGHT_BASE_URL || 'http://127.0.0.1:4173';
const publicURL = process.env.DISC_PUBLIC_BASE_URL || 'https://www.crescimentodeverdade.com.br';
const expect = baseExpect.configure({ timeout: 20000 });
const saved = JSON.parse(await fs.readFile('.cache/admin-audit/state.json', 'utf8'));
const auth = JSON.parse(saved.origins.flatMap(o => o.localStorage).find(item => item.name.startsWith('sb-') && item.name.endsWith('-auth-token')).value);
const env = loadEnv('development', process.cwd(), '');
const db = createClient(env.SUPABASE_URL, env.SUPABASE_PUBLISHABLE_KEY, {
  global: { headers: { Authorization: `Bearer ${auth.access_token}` } },
  auth: { persistSession: false, autoRefreshToken: false },
});
const { data: { user }, error: authError } = await db.auth.getUser(auth.access_token);
if (authError || !user) throw new Error('Sessão administrativa indisponível.');
const id = `audit-disc-${crypto.randomUUID()}`;
const name = 'Auditoria DISC temporária';
const result = { created: false, submitted: false, automaticallyReceived: false, freshBrowser: false, cleaned: false };
let step = 'preparação';
const browser = await chromium.launch();
try {
  const adminContext = await browser.newContext({ storageState: saved, permissions: ['clipboard-read', 'clipboard-write'] });
  const admin = await adminContext.newPage();
  await admin.addInitScript(({ id, name }) => {
    localStorage.setItem('mentoria-store-v2', JSON.stringify({ clientes: [{ id, nome: name, email: 'qa@example.invalid', telefone: '', objetivo: 'Teste temporário', plano: 'Essencial', valorMensal: 0, status: 'ativo', inicio: '2026-10-27', sessoesContratadas: 1 }], sessoes: [], leads: [] }));
    localStorage.removeItem('mentoria-disc-v1');
  }, { id, name });
  step = 'criação do convite pela interface local';
  await admin.goto(`${baseURL}/disc?cliente=${id}`);
  await expect(admin.getByRole('button', { name: 'Gerar link do teste' })).toBeEnabled();
  await admin.getByRole('button', { name: 'Gerar link do teste' }).click();
  const region = admin.getByRole('region', { name: 'Testes DISC enviados e recebidos' });
  await expect(region.getByText('Aguardando resposta', { exact: true })).toBeVisible();
  const link = await admin.evaluate(() => navigator.clipboard.readText());
  const token = new URL(link).pathname.split('/').at(-1);
  if (!/^[a-f0-9]{64}$/.test(token)) throw new Error('O link não foi copiado corretamente.');
  result.created = true;

  step = 'resposta pública dos 24 grupos';
  const publicContext = await browser.newContext();
  const client = await publicContext.newPage();
  await client.goto(`${publicURL}/teste-disc/${token}`);
  await client.getByRole('button', { name: 'Começar o teste' }).click();
  for (let group = 1; group <= 24; group++) {
    await expect(client.getByText(`Grupo ${group} de 24`, { exact: true })).toBeVisible();
    await client.getByRole('button', { name: 'Mais', exact: true }).nth(0).click();
    await client.getByRole('button', { name: 'Menos', exact: true }).nth(1).click();
    await client.getByRole('button', { name: group < 24 ? 'Avançar' : 'Enviar ao mentor', exact: true }).click();
  }
  await expect(client.getByText('Respostas enviadas ao seu mentor.', { exact: true })).toBeVisible();
  result.submitted = true;

  step = 'recebimento automático no painel aberto';
  await expect(region.getByRole('button', { name: 'Ver resultado' })).toBeVisible({ timeout: 30000 });
  await expect(region.getByText(/Respondido em/)).toBeVisible();
  result.automaticallyReceived = true;

  step = 'consulta em outro navegador sem cadastro ou histórico local';
  const authOnly = { ...saved, origins: saved.origins.map(o => ({ ...o, localStorage: o.localStorage.filter(item => item.name.startsWith('sb-')) })) };
  const cleanContext = await browser.newContext({ storageState: authOnly });
  const cleanPage = await cleanContext.newPage();
  await cleanPage.goto(`${baseURL}/disc`);
  const received = cleanPage.getByRole('region', { name: 'Testes DISC enviados e recebidos' }).getByRole('listitem').filter({ hasText: name });
  await expect(received.getByRole('button', { name: 'Ver resultado' })).toBeVisible();
  await received.getByRole('button', { name: 'Ver resultado' }).click();
  await expect(cleanPage).toHaveURL(new RegExp(`cliente=${id}`));
  await expect(cleanPage.locator('#cliente-disc')).toHaveText(name);
  await expect(cleanPage.getByText(/Perfil I\/C/)).toBeVisible();
  const resultTab = cleanPage.getByRole('tabpanel');
  await expect(resultTab.getByText(/Teste DISC por link/)).toBeVisible();
  result.freshBrowser = true;
  await fs.mkdir('.cache/disc-return', { recursive: true });
  await cleanPage.screenshot({ path: '.cache/disc-return/resultado-recebido.png', fullPage: true, mask: [cleanPage.locator('aside p')] });
} catch (e) {
  console.error(`Falha na etapa: ${step}. ${String(e.message).replace(/[a-f0-9]{64}/gi, '[token]').replace(/[\w.+-]+@[\w.-]+\.[a-z]+/gi, '[email]')}`);
  process.exitCode = 1;
} finally {
  const { error } = await db.from('disc_convites').delete().eq('owner_id', user.id).eq('cliente_id', id);
  const { count, error: checkError } = await db.from('disc_convites').select('id', { count: 'exact', head: true }).eq('owner_id', user.id).eq('cliente_id', id);
  result.cleaned = !error && !checkError && count === 0;
  if (!result.cleaned) { console.error('A limpeza do convite temporário precisa ser verificada.'); process.exitCode = 1; }
  await browser.close();
  await fs.mkdir('.cache/disc-return', { recursive: true });
  await fs.writeFile('.cache/disc-return/resultado.json', JSON.stringify({ at: new Date().toISOString(), ...result }, null, 2));
  console.log(JSON.stringify(result));
}
