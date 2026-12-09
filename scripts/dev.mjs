import { spawnSync } from 'node:child_process';
const args = process.argv
  .slice(2)
  .flatMap((arg) => (arg === '--strictPort' ? [] : [arg === '--host' ? '--hostname' : arg]));
const next = new URL('../node_modules/next/dist/bin/next', import.meta.url);
const result = spawnSync(process.execPath, [next.pathname, 'dev', ...args], { stdio: 'inherit' });
process.exit(result.status ?? 1);
