import { test, expect } from '@playwright/test';

// No account creation, email sending, login attempts or writes to business data.
const publicRoutes = ['/', '/acesso', '/reset-password', '/teste-disc/token-invalido-auditoria', '/plano-disc/token-invalido-auditoria', '/pagina-inexistente-auditoria'];
const privateRoutes = ['/painel', '/agenda', '/clientes', '/crm', '/disc', '/metodo', '/relatorios', '/propostas', '/dados'];

for (const route of publicRoutes) {
  test(`mapear ${route}`, async ({ page }, testInfo) => {
    const pageErrors = [];
    const failedResponses = [];
    const failedRequests = [];
    page.on('pageerror', e => pageErrors.push(e.message));
    page.on('response', r => { if (r.status() >= 400) failedResponses.push({ url: r.url().split('?')[0], status: r.status() }); });
    page.on('requestfailed', r => failedRequests.push({ url: r.url().split('?')[0], error: r.failure()?.errorText }));
    const response = await page.goto(route, { waitUntil: 'networkidle' });
    await expect(page.locator('h1')).toBeVisible();
    if (route === '/acesso') await expect(page.locator('#auth-email')).toBeVisible();
    if (route === '/reset-password') await expect(page.getByRole('heading', { name: /Este link/ })).toBeVisible();
    if (route.startsWith('/teste-disc/')) await expect(page.getByText(/Este link não é válido/)).toBeVisible();
    if (route.startsWith('/plano-disc/')) await expect(page.getByRole('alert')).toBeVisible();
    await page.locator('img').evaluateAll(async imgs => { await Promise.all(imgs.map(img => { img.loading = 'eager'; return img.decode().catch(() => {}); })); });
    const audit = await page.evaluate(() => {
      const visible = el => el.getClientRects().length > 0;
      return {
        url: location.href, title: document.title, lang: document.documentElement.lang,
        headings: [...document.querySelectorAll('h1,h2,h3')].map(el => ({ level: el.tagName, text: el.textContent })),
        links: [...document.querySelectorAll('a')].map(el => ({ text: el.textContent?.trim(), href: el.getAttribute('href'), visible: visible(el) })),
        missingAnchors: [...document.querySelectorAll('a[href^="#"]')].filter(el => el.hash && !document.getElementById(decodeURIComponent(el.hash.slice(1)))).map(el => el.getAttribute('href')),
        brokenImages: [...document.images].filter(el => !el.complete || !el.naturalWidth).map(el => el.getAttribute('src')),
        overflow: { viewport: innerWidth, width: document.documentElement.scrollWidth },
        overflowingElements: [...document.querySelectorAll('body *')].filter(el => visible(el) && el.getBoundingClientRect().right > innerWidth + 2).slice(0, 15).map(el => ({ tag: el.tagName, class: String(el.className).slice(0, 150) })),
        unnamedControls: [...document.querySelectorAll('button,input,select,textarea')].filter(el => visible(el) && !el.textContent?.trim() && !el.getAttribute('aria-label') && !el.getAttribute('aria-labelledby') && !el.labels?.length && el.type !== 'hidden').map(el => ({ tag: el.tagName, id: el.id })),
        bodyText: document.body.innerText.slice(0, 18000),
      };
    });
    await page.screenshot({ path: testInfo.outputPath('page.png'), fullPage: true });
    await testInfo.attach('page.png', { path: testInfo.outputPath('page.png'), contentType: 'image/png' });
    await testInfo.attach('audit.json', { body: JSON.stringify({ route, status: response?.status(), pageErrors, failedResponses, failedRequests, ...audit }, null, 2), contentType: 'application/json' });
    expect.soft(pageErrors, 'Erros JavaScript não tratados').toEqual([]);
    expect.soft(audit.brokenImages, 'Imagens quebradas').toEqual([]);
    expect.soft(audit.missingAnchors, 'Âncoras inexistentes').toEqual([]);
    expect.soft(audit.overflow.width, 'Rolagem horizontal').toBeLessThanOrEqual(audit.overflow.viewport + 2);
    expect.soft(audit.unnamedControls, 'Controles sem nome acessível').toEqual([]);
    expect.soft(audit.lang).toMatch(/^pt/);
    if (route.includes('inexistente')) expect(response?.status()).toBe(404);
    else expect(response?.status()).toBe(200);
  });
}

for (const route of privateRoutes) {
  test(`acesso anônimo ${route}`, async ({ page }) => {
    await page.goto(route);
    await expect(page).toHaveURL(/\/(acesso)?$/);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Sair', exact: true })).toHaveCount(0);
  });
}

test('login: campos obrigatórios, visibilidade de senha e cadastro', async ({ page }) => {
  await page.goto('/acesso');
  const email = page.locator('#auth-email');
  const password = page.locator('#auth-senha');
  await expect(email).toBeVisible();
  await page.getByRole('button', { name: 'Entrar no sistema' }).click();
  expect(await email.evaluate(el => el.validity.valueMissing)).toBe(true);
  await password.fill('senha-apenas-local');
  await page.getByRole('button', { name: 'Mostrar senha' }).click();
  await expect(password).toHaveAttribute('type', 'text');
  await page.getByRole('button', { name: 'Ocultar senha' }).click();
  await expect(password).toHaveAttribute('type', 'password');
  await page.getByRole('button', { name: 'Criar conta', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Criar meu login' })).toBeVisible();
  await expect(password).toHaveAttribute('autocomplete', 'new-password');
  await page.getByRole('button', { name: 'Fazer login', exact: true }).click();
  await page.getByRole('button', { name: 'Esqueci minha senha' }).click();
  await expect(page.getByText('Digite seu e-mail acima para receber o link de nova senha.')).toBeVisible();
});

test('CTA Conheça o método aponta para a seção Método', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('link', { name: /Conheça o método/ })).toHaveAttribute('href', '#metodo');
});

test('recuperação inválida oferece caminho direto para solicitar novo link', async ({ page }) => {
  await page.goto('/reset-password');
  await expect(page.getByRole('heading', { name: /Este link/ })).toBeVisible();
  await page.getByRole('link', { name: /Voltar/ }).click();
  await expect(page.getByRole('button', { name: 'Esqueci minha senha' })).toBeVisible();
});

test('404 apresenta mensagem em português', async ({ page }) => {
  await page.goto('/pagina-inexistente-auditoria');
  await expect(page.getByRole('heading', { name: /Página não encontrada/i })).toBeVisible();
});

test('menu móvel abre, navega e fecha', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'mobile', 'Menu exclusivo do celular');
  await page.goto('/');
  const menu = page.locator('details.mobile-menu');
  await menu.locator('summary').click();
  await expect(menu).toHaveAttribute('open', '');
  await menu.getByRole('link', { name: 'Método', exact: true }).click();
  await expect(page).toHaveURL(/#metodo$/);
  await expect(menu).not.toHaveAttribute('open', '');
});
