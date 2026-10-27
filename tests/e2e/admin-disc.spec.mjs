import { test, expect } from '@playwright/test';
const state = process.env.PLAYWRIGHT_ADMIN_STATE;
test.use({ storageState: state || { cookies: [], origins: [] }, trace: 'off' });
test.skip(!state, 'Sessão administrativa privada necessária.');

test('admin DISC seleciona cliente e consulta abas sem gerar ou enviar', async ({ page }, testInfo) => {
  const errors = [];
  const responses = [];
  page.on('pageerror', () => errors.push('Erro JavaScript não tratado'));
  page.on('response', r => { if (r.status() >= 400) responses.push({ path: new URL(r.url()).pathname, status: r.status() }); });
  await page.goto('/disc');
  await page.locator('#cliente-disc').click();
  await page.getByRole('option').first().click();
  await page.waitForLoadState('networkidle');
  await expect(page.getByRole('button', { name: 'Gerar link do teste' })).toBeEnabled();
  for (const name of ['Aplicar aqui', 'Resultados', 'Leituras']) {
    const tab = page.getByRole('tab', { name, exact: true });
    await tab.click();
    await expect(tab).toHaveAttribute('aria-selected', 'true');
  }
  await testInfo.attach('admin-audit.json', { body: JSON.stringify({ route: '/disc', errors, responses, test: 'Seleção de cliente e leitura de abas; nenhum envio ou geração' }, null, 2), contentType: 'application/json' });
  expect(errors).toEqual([]);
  expect(responses, 'Consultas DISC sem falhas HTTP').toEqual([]);
});

test('admin CRM oferece nome acessível para ações de cada lead', async ({ page }, testInfo) => {
  await page.goto('/crm');
  await expect(page.locator('.management-shell')).toBeVisible();
  const unnamed = await page.getByRole('button', { name: '', exact: true }).count();
  await testInfo.attach('admin-audit.json', { body: JSON.stringify({ route: '/crm', unnamedButtons: unnamed }, null, 2), contentType: 'application/json' });
  expect(unnamed, 'Botões de ação sem nome acessível').toBe(0);
});
