import { chromium } from '@playwright/test';
import fs from 'node:fs/promises';

const email = process.env.AUDIT_LOGIN_EMAIL;
const password = process.env.AUDIT_LOGIN_PASSWORD;
if (!email || !password) throw new Error('Defina AUDIT_LOGIN_EMAIL e AUDIT_LOGIN_PASSWORD apenas no ambiente do processo.');
const baseURL = process.env.PLAYWRIGHT_BASE_URL || 'https://mymentor-dashboard.lovable.app';
const statePath = '.cache/admin-audit/state.json';
await fs.mkdir('.cache/admin-audit', { recursive: true });
const browser = await chromium.launch();
try {
  const context = await browser.newContext();
  const page = await context.newPage();
  await page.goto(`${baseURL}/acesso`);
  await page.locator('#auth-email').fill(email);
  await page.locator('#auth-senha').fill(password);
  await page.getByRole('button', { name: 'Entrar no sistema', exact: true }).click();
  await page.getByRole('link', { name: /Acessar como administrador/ }).waitFor({ timeout: 30000 });
  await page.getByRole('link', { name: /Acessar como administrador/ }).click();
  await page.getByRole('navigation', { name: 'Navegação do sistema' }).waitFor({ timeout: 30000 });
  await context.storageState({ path: statePath });
  console.log(JSON.stringify({ login: 'ok', origin: new URL(page.url()).origin, statePath }));
} catch {
  console.error('Não foi possível confirmar o acesso administrativo. Credenciais e resposta de autenticação não foram registradas.');
  process.exitCode = 1;
} finally {
  await browser.close();
}
