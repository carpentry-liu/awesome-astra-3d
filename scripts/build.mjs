import { spawnSync } from 'node:child_process';
import './generate-catalog.mjs';
// Node 24.14 on Windows aborts during Vinext prerender shutdown (libuv async.c).
// Use the verified Node 22 runtime from the official npm distribution there.
const needsCompatibleRuntime =
  process.platform === 'win32' &&
  Number(process.versions.node.split('.')[0]) >= 24;
// npm run build supplies the JS entry point, so Windows needs no command shell.
const npmCli = process.env.npm_execpath;
const result = needsCompatibleRuntime
  ? spawnSync(
      npmCli ? process.execPath : 'npm.cmd',
      [
        ...(npmCli ? [npmCli] : []),
        'exec',
        '--yes',
        '--package=node@22.22.0',
        '--',
        'node',
        'node_modules/vinext/dist/cli.js',
        'build',
      ],
      { stdio: 'inherit', shell: !npmCli },
    )
  : spawnSync(process.execPath, ['node_modules/vinext/dist/cli.js', 'build'], {
      stdio: 'inherit',
    });
if (result.error) {
  console.error(result.error.message);
  process.exit(1);
}
if (result.status !== 0) process.exit(result.status ?? 1);
const { generateStaticPages } = await import('./generate-case-pages.mjs');
generateStaticPages();
await import('./verify-export.mjs');
