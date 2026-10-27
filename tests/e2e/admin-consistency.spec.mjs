import { test, expect } from '@playwright/test';
const state = process.env.PLAYWRIGHT_ADMIN_STATE;
test.use({ storageState: state || { cookies: [], origins: [] }, trace: 'off' });
test.skip(!state, 'Sessão administrativa privada necessária.');

test('admin indicador mensal exclui sessões de anos anteriores', async ({ page }) => {
  const now = new Date();
  const current = new Date(now.getFullYear(), now.getMonth(), 10, 12).toISOString();
  const previous = new Date(now.getFullYear() - 1, now.getMonth(), 10, 12).toISOString();
  // Only synthetic browser-local data. No client, session or proposal is written to the server.
  await page.addInitScript(({ current, previous }) => {
    localStorage.setItem('mentoria-store-v2', JSON.stringify({
      clientes: [{ id: 'audit-fixture', nome: 'Cliente sintético de auditoria', email: 'qa@example.invalid', telefone: '', objetivo: 'Teste local', plano: 'Essencial', valorMensal: 100, status: 'ativo', inicio: current.slice(0, 10), sessoesContratadas: 2, fase: 1 }],
      sessoes: [current, previous].map((data, i) => ({ id: `audit-session-${i}`, clienteId: 'audit-fixture', data, duracao: 60, tema: 'Teste local', status: 'realizada' })),
      leads: [],
    }));
  }, { current, previous });
  await page.goto('/painel');
  const label = page.getByText('Realizadas no mês', { exact: true });
  await expect(label).toBeVisible();
  const value = label.locator('..').locator('p').first();
  await expect(value).toHaveText('1');
});

test('admin sessão nova identifica explicitamente dados de demonstração', async ({ page }) => {
  // Preserve authentication only; inspect the app as it appears in a new browser.
  await page.addInitScript(() => {
    for (const key of Object.keys(localStorage)) if (!key.startsWith('sb-')) localStorage.removeItem(key);
  });
    await page.goto('/painel');
    await expect(page.locator('.management-shell')).toBeVisible();
    const hasSeed = await page.evaluate(() => {
      const data = JSON.parse(localStorage.getItem('mentoria-store-v2') || '{}');
      return data.clientes?.some(c => c.id === 'c1' && c.empresa === 'Studio Flow') === true;
    });
    expect(hasSeed, 'Uma sessão nova recebeu a base de demonstração padrão').toBe(true);
    await expect(page.getByText(/dados de demonstração|modo demonstração|dados fictícios/i).first()).toBeVisible();
});
