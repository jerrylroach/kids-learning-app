import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { defineConfig, type Plugin } from 'vite';

/** Injects the list of built files into dist/sw.js so the first visit can be fully cached. */
function precacheManifest(): Plugin {
  let outDir = 'dist';
  return {
    name: 'precache-manifest',
    apply: 'build',
    configResolved(cfg) {
      outDir = cfg.build.outDir;
    },
    closeBundle() {
      const walk = (dir: string): string[] =>
        readdirSync(dir).flatMap((f) => {
          const p = join(dir, f);
          return statSync(p).isDirectory() ? walk(p) : [p];
        });
      const files = walk(outDir)
        .map((f) => './' + relative(outDir, f))
        .filter((f) => f !== './sw.js')
        .sort();
      const swPath = join(outDir, 'sw.js');
      const stamp = String(files.length) + '-' + Date.now().toString(36);
      const src = readFileSync(swPath, 'utf8')
        .replace('__PRECACHE__', JSON.stringify(['./', ...files]))
        .replace('__VERSION__', stamp);
      writeFileSync(swPath, src);
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [precacheManifest()],
  build: { target: 'es2022' },
  test: { include: ['tests/**/*.test.ts'], environment: 'node' },
});
