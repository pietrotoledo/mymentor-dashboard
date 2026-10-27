import fs from 'node:fs/promises';
import path from 'node:path';

const [input, output] = process.argv.slice(2);
if (!input || !output) throw new Error('Uso: node scripts/exportar-auditoria-admin.mjs resultados.json resumo.json');
const report = JSON.parse(await fs.readFile(input, 'utf8'));
const tests = [];
async function visit(suite) {
  for (const spec of suite.specs || []) for (const test of spec.tests || []) {
    const result = test.results.at(-1);
    const metadata = [];
    for (const attachment of result?.attachments || []) {
      if (attachment.name !== 'admin-audit.json') continue;
      const raw = attachment.body ? Buffer.from(attachment.body, 'base64').toString('utf8') : await fs.readFile(attachment.path, 'utf8');
      metadata.push(JSON.parse(raw));
    }
    tests.push({ title: spec.title, project: test.projectName, status: result?.status, metadata });
  }
  for (const child of suite.suites || []) await visit(child);
}
for (const suite of report.suites || []) await visit(suite);
await fs.mkdir(path.dirname(output), { recursive: true });
await fs.writeFile(output, JSON.stringify({ stats: report.stats, tests }, null, 2) + '\n');
console.log(JSON.stringify({ output, stats: report.stats }));
