import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const failures = [];
const fail = (message) => failures.push(message);
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');
const exists = (file) => fs.existsSync(path.join(root, file));

const pkg = JSON.parse(read('package.json'));
for (const [name, script] of Object.entries(pkg.scripts ?? {})) {
  if (String(script).includes('next lint')) fail(`package.json script "${name}" uses removed command: next lint`);
}
for (const required of ['lint', 'typecheck', 'test', 'check:next16', 'verify']) {
  if (!pkg.scripts?.[required]) fail(`package.json missing required script: ${required}`);
}

for (const candidate of ['middleware.ts', 'middleware.js', 'src/middleware.ts', 'src/middleware.js']) {
  if (exists(candidate)) fail(`${candidate} uses the deprecated middleware convention; use proxy.ts/proxy.js`);
}
for (const candidate of ['.eslintrc', '.eslintrc.js', '.eslintrc.cjs', '.eslintrc.json']) {
  if (exists(candidate)) fail(`${candidate} is legacy ESLint config; use eslint.config.mjs`);
}

const nextConfig = read('next.config.ts');
for (const pattern of [
  ['serverRuntimeConfig', 'serverRuntimeConfig was removed in Next.js 16'],
  ['publicRuntimeConfig', 'publicRuntimeConfig was removed in Next.js 16'],
  ['skipMiddlewareUrlNormalize', 'use skipProxyUrlNormalize in Next.js 16'],
  ['dynamicIO', 'experimental.dynamicIO was removed in Next.js 16'],
]) {
  if (nextConfig.includes(pattern[0])) fail(`next.config.ts contains ${pattern[0]}: ${pattern[1]}`);
}
if (!/typedRoutes\s*:\s*true/.test(nextConfig)) fail('next.config.ts must enable typedRoutes');
if (!/turbopack\s*:/.test(nextConfig)) fail('next.config.ts must pin turbopack.root explicitly');

const tsconfig = JSON.parse(read('tsconfig.json'));
if (!tsconfig.include?.includes('.next/types/**/*.ts')) fail('tsconfig.json must include .next/types/**/*.ts');
if (tsconfig.include?.some((entry) => entry.startsWith('/tmp/'))) fail('tsconfig.json contains machine-local /tmp include entries');

if (exists('AGENTS.md') && exists('CLAUDE.md') && read('CLAUDE.md').trim() !== '@AGENTS.md') {
  fail('CLAUDE.md must stay in sync with AGENTS.md via exactly: @AGENTS.md');
}

if (failures.length) {
  console.error('Next.js 16 executable guardrails failed:');
  for (const failure of failures) console.error(`- ${failure}`);
  process.exit(1);
}
console.log('Next.js 16 executable guardrails passed');
