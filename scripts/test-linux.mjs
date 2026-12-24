import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url)).replace(/[\\/]$/, '');
const { devDependencies } = JSON.parse(readFileSync(`${root}/package.json`, 'utf8'));
const image = `mcr.microsoft.com/playwright:v${devDependencies['@playwright/test']}-noble`;

const script = [
  'set -euo pipefail',
  'apt-get update -qq',
  'apt-get install -qq -y fonts-dejavu > /dev/null',
  'git config --global --add safe.directory /src',
  'mkdir /work',
  'git -C /src ls-files -z --cached --others --exclude-standard | tar -C /src --null -T - -cf - | tar -C /work -xf -',
  'cd /work',
  'node --version',
  'npm ci --no-audit --no-fund',
  'npm test',
  'npm run build',
  'npm run test:e2e',
].join('\n');

const { status } = spawnSync(
  'docker',
  ['run', '--rm', '--init', '--ipc=host', '-e', 'CI=true', '-v', `${root}:/src:ro`, image, 'bash', '-c', script],
  { stdio: 'inherit' },
);

process.exit(status ?? 1);
