import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseEnv } from 'node:util';

const root = fileURLToPath(new URL('../', import.meta.url));
const config = JSON.parse(fs.readFileSync(path.join(root, 'lovable.config.json'), 'utf8'));
const app = path.join(root, config.sourceDirectory);
const mode = process.argv.includes('--development') ? 'development' : 'production';
const envFiles = ['.env', '.env.local', `.env.${mode}`, `.env.${mode}.local`].filter(file => fs.existsSync(path.join(app, file)));
const env = { ...Object.assign({}, ...envFiles.map(file => parseEnv(fs.readFileSync(path.join(app, file), 'utf8')))), ...process.env };
const errors = [];
const warnings = [];
for (const name of ['VITE_SUPABASE_URL', 'VITE_SUPABASE_PUBLISHABLE_KEY', 'SUPABASE_URL', 'SUPABASE_PUBLISHABLE_KEY']) {
  if (!env[name]) errors.push(`Variável local ausente: ${name}`);
}
for (const name of ['VITE_SUPABASE_URL', 'SUPABASE_URL']) {
  if (!env[name]) continue;
  try {
    const url = new URL(env[name]);
    if (url.hostname !== `${config.supabaseProjectRef}.supabase.co`) errors.push(`Projeto Supabase divergente em ${name}`);
    if (url.protocol !== 'https:') errors.push(`URL sem HTTPS em ${name}`);
  } catch { errors.push(`URL inválida em ${name}`); }
}
for (const name of ['VITE_SUPABASE_PUBLISHABLE_KEY', 'SUPABASE_PUBLISHABLE_KEY']) {
  const key = env[name];
  if (!key) continue;
  if (key.startsWith('sb_secret_')) errors.push(`Chave privada indevida em ${name}`);
  else if (key === 'sb_publishable_') errors.push(`Chave pública não preenchida em ${name}`);
  else if (!key.startsWith('sb_publishable_')) {
    try {
      const payload = JSON.parse(Buffer.from(key.split('.')[1] ?? '', 'base64url').toString());
      if (payload.role !== 'anon') errors.push(`Chave não pública em ${name}`);
      if (payload.ref && payload.ref !== config.supabaseProjectRef) errors.push(`Referência da chave divergente em ${name}`);
    } catch { errors.push(`Formato de chave não reconhecido em ${name}`); }
  }
}
for (const name of Object.keys(env)) if (name.startsWith('VITE_') && /SECRET|SERVICE_ROLE|OMNIROUTE_API_KEY/.test(name)) errors.push(`Variável privada exposta ao navegador: ${name}`);
const toml = fs.readFileSync(path.join(app, 'supabase/config.toml'), 'utf8');
if (!toml.includes(`project_id = "${config.supabaseProjectRef}"`)) errors.push('Referência Supabase divergente no config.toml');
for (const file of ['package.json', 'package-lock.json', 'vite.config.ts', '.lovable/project.json', 'public/marca/logo-simbolo.png']) if (!fs.existsSync(path.join(app, file))) errors.push(`Arquivo necessário ausente: ${file}`);
if (!config.repositoryConnectionVerified) warnings.push('Vínculo do repositório/branch com o Lovable ainda não verificado.');
warnings.push('Esta verificação é local; não valida variáveis nem acesso no Lovable.');
const report = { projectId: config.projectId, supabaseProjectRef: config.supabaseProjectRef, mode, envFiles, errors, warnings };
console.log(JSON.stringify(report, null, 2));
process.exitCode = errors.length ? 1 : 0;
