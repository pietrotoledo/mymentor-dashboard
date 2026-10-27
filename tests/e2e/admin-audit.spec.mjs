import { test, expect } from '@playwright/test';
import fs from 'node:fs/promises';

const state = process.env.PLAYWRIGHT_ADMIN_STATE;
const routes = ['/painel', '/clientes', '/agenda', '/crm', '/propostas', '/disc', '/metodo', '/relatorios', '/dados'];
test.use({ storageState: state || { cookies: [], origins: [] }, trace: 'off' });
test.skip(!state, 'Defina PLAYWRIGHT_ADMIN_STATE com a sessão privada em .cache.');

async function scan(page) {
  return page.evaluate(() => {
    const visible = el => el.getClientRects().length > 0 && !el.closest('[aria-hidden="true"],[inert]') && getComputedStyle(el).visibility !== 'hidden' && el.getBoundingClientRect().width > 1 && el.getBoundingClientRect().height > 1;
    const fields = [...document.querySelectorAll('input:not([type="hidden"]),textarea,select,[role="combobox"]')].filter(visible);
    const named = el => Boolean(el.getAttribute('aria-label') || el.getAttribute('aria-labelledby') || el.labels?.length || el.getAttribute('title'));
    return {
      route: location.pathname,
      title: document.title,
      h1: [...document.querySelectorAll('h1')].map(el => el.textContent),
      overflow: { viewport: innerWidth, width: document.documentElement.scrollWidth },
      overflowingElements: [...document.querySelectorAll('main *')].filter(el => visible(el) && el.getBoundingClientRect().right > innerWidth + 2).slice(0, 12).map(el => ({ tag: el.tagName, class: String(el.className).slice(0, 100) })),
      unnamedFields: fields.filter(el => !named(el)).map(el => ({ tag: el.tagName, id: el.id, name: el.getAttribute('name'), role: el.getAttribute('role') })),
      brokenImages: [...document.images].filter(el => !el.complete || !el.naturalWidth).map(el => new URL(el.src).pathname),
    };
  });
}

for (const route of routes) {
  test(`admin mapear ${route}`, async ({ page }, testInfo) => {
    const errors = [];
    const responses = [];
    page.on('pageerror', e => errors.push(e.message.replace(/[\w.+-]+@[\w.-]+\.[a-z]+/gi, '[email]').replace(/[a-f0-9]{64}/gi, '[token]')));
    page.on('response', r => { if (r.status() >= 400) responses.push({ path: new URL(r.url()).pathname, status: r.status() }); });
    await page.goto(route, { waitUntil: 'networkidle' });
    await expect(page.locator('.management-shell')).toBeVisible({ timeout: 20000 });
    await expect(page.locator('h1')).toBeVisible();
    const audit = { ...await scan(page), errors, responses };
    await testInfo.attach('admin-audit.json', { body: JSON.stringify(audit, null, 2), contentType: 'application/json' });
    // Full private UI evidence remains gitignored; never export storage state or traces.
    await fs.mkdir('.cache/admin-audit/private', { recursive: true });
    await fs.writeFile(`.cache/admin-audit/private/${route.slice(1)}-${testInfo.project.name}.txt`, await page.locator('body').innerText());
    await page.screenshot({ path: testInfo.outputPath('page.png'), fullPage: true, mask: [page.locator('aside p')] });
    expect.soft(errors, 'Erros JavaScript não tratados').toEqual([]);
    expect.soft(responses, 'Respostas HTTP de erro').toEqual([]);
    expect.soft(audit.brokenImages, 'Imagens quebradas').toEqual([]);
    expect.soft(audit.overflow.width, 'Rolagem horizontal').toBeLessThanOrEqual(audit.overflow.viewport + 2);
    expect.soft(audit.unnamedFields, 'Campos sem nome acessível').toEqual([]);
  });
}

for (const [route, button, title] of [
  ['/clientes', 'Cadastrar cliente', /Cadastrar cliente|Novo cliente/],
  ['/agenda', 'Nova sessão', /Agendar sessão/],
  ['/crm', 'Novo lead', /Adicionar lead/],
]) {
  test(`admin formulário ${route}`, async ({ page }, testInfo) => {
    await page.goto(route);
    await page.getByRole('button', { name: button, exact: true }).click();
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    await expect(dialog.getByRole('heading', { name: title })).toBeVisible();
    const audit = await scan(page);
    await testInfo.attach('admin-audit.json', { body: JSON.stringify(audit, null, 2), contentType: 'application/json' });
    await page.screenshot({ path: testInfo.outputPath('dialog.png'), fullPage: true, mask: [page.locator('aside p')] });
    expect.soft(audit.unnamedFields, 'Campos sem nome acessível no formulário').toEqual([]);
    const bounds = await dialog.evaluate(el => ({ top: el.getBoundingClientRect().top, bottom: el.getBoundingClientRect().bottom, height: innerHeight }));
    expect.soft(bounds.top, 'Início do formulário dentro da janela').toBeGreaterThanOrEqual(0);
    expect.soft(bounds.bottom, 'Final do formulário dentro da janela').toBeLessThanOrEqual(bounds.height + 2);
    await page.keyboard.press('Escape');
    await expect(dialog).not.toBeVisible();
  });
}

test('admin busca global encontra filtro sem gravar dados', async ({ page }) => {
  await page.goto('/painel');
  await page.getByPlaceholder('Pesquisar clientes', { exact: true }).fill('AUDITORIA_SEM_RESULTADOS_20261027');
  await page.getByPlaceholder('Pesquisar clientes', { exact: true }).press('Enter');
  await expect(page).toHaveURL(/\/clientes\?q=AUDITORIA_SEM_RESULTADOS_20261027/);
  await expect(page.locator('#busca-clientes')).toHaveValue('AUDITORIA_SEM_RESULTADOS_20261027');
  await page.getByRole('button', { name: 'Limpar pesquisa', exact: true }).click();
  await expect(page.locator('#busca-clientes')).toHaveValue('');
});

test('admin agenda alterna filtros sem gravar', async ({ page }) => {
  await page.goto('/agenda');
  for (const label of ['Agendadas', 'Realizadas', 'Canceladas', 'Todas']) {
    const tab = page.getByRole('tab', { name: label, exact: true });
    await tab.click();
    await expect(tab).toHaveAttribute('aria-selected', 'true');
  }
  const monthLabel = page.getByRole('button', { name: 'Hoje', exact: true }).locator('../..').locator('p').first();
  const currentMonth = await monthLabel.textContent();
  await page.getByRole('button', { name: 'Próximo mês', exact: true }).click();
  await expect(monthLabel).not.toHaveText(currentMonth);
  await page.getByRole('button', { name: 'Hoje', exact: true }).click();
  await expect(monthLabel).toHaveText(currentMonth);
});

test('admin conferência de dados faz leitura local', async ({ page }) => {
  await page.goto('/dados');
  await page.getByRole('button', { name: 'Conferir dados deste navegador', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Inventário: Dados deste navegador' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Exportar inventário revisado' })).toBeDisabled();
});

test('admin navegação móvel fecha menu ao selecionar página', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'mobile', 'Menu móvel');
  await page.goto('/painel');
  await page.getByRole('button', { name: 'Menu', exact: true }).click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  await dialog.getByRole('link', { name: 'Agenda', exact: true }).click();
  await expect(page).toHaveURL(/\/agenda$/);
  await expect(dialog).not.toBeVisible();
});
