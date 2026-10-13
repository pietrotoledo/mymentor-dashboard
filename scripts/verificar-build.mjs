import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
const result = spawnSync(process.execPath, ['node_modules/vite/bin/vite.js', 'build'], { encoding: 'utf8', maxBuffer: 12 * 1024 * 1024 });
fs.mkdirSync('.logs', { recursive: true });
fs.writeFileSync('.logs/build.txt', (result.stdout ?? '') + (result.stderr ?? ''));
console.log(JSON.stringify({ buildExitCode: result.status, error: result.error?.message, log: '.logs/build.txt' }));
process.exit(result.status ?? 1);
