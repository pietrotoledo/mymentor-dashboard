import fs from 'node:fs/promises';
import path from 'node:path';

const [input, destination] = process.argv.slice(2);
if (!input || !destination) throw new Error('Uso: node scripts/exportar-auditoria.mjs resultados.json pasta-destino');
const report = JSON.parse(await fs.readFile(input, 'utf8'));
await fs.mkdir(destination, { recursive: true });
const tests = [];
const pages = [];
async function visit(suite) {
  for (const spec of suite.specs || []) {
    for (const test of spec.tests || []) {
      const result = test.results.at(-1);
      const item = { title: spec.title, project: test.projectName, status: result?.status, durationMs: result?.duration };
      for (const attachment of result?.attachments || []) {
        if (attachment.name === 'audit.json') {
          const raw = attachment.body ? Buffer.from(attachment.body, 'base64').toString('utf8') : await fs.readFile(attachment.path, 'utf8');
          pages.push({ project: test.projectName, ...JSON.parse(raw) });
        }
        if (result.status === 'failed' && attachment.contentType === 'image/png' && attachment.path) {
          const name = `falha-${test.projectName}-linha-${spec.line}.png`;
          await fs.copyFile(attachment.path, path.join(destination, name));
          item.screenshot = name;
        }
      }
      tests.push(item);
    }
  }
  for (const child of suite.suites || []) await visit(child);
}
for (const suite of report.suites || []) await visit(suite);
await fs.writeFile(path.join(destination, 'resumo.json'), JSON.stringify({ stats: report.stats, tests }, null, 2) + '\n');
await fs.writeFile(path.join(destination, 'paginas.json'), JSON.stringify(pages, null, 2) + '\n');
console.log(JSON.stringify({ destination, stats: report.stats, pages: pages.length, failedRequests: pages.flatMap(p => p.failedRequests), failedResponses: pages.flatMap(p => p.failedResponses) }, null, 2));
