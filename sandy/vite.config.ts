import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig, type Plugin } from 'vite';

/** When Jerry Met Sandy builds into dist/sandy/, next to Jerry Has Bills. */
const here = fileURLToPath(new URL('.', import.meta.url));
const dist = resolve(here, '../dist/sandy');

/** Writes dist/sandy/sw.js: pre-caches the whole build for offline play; its version is a hash of the build. */
function offlineServiceWorker(): Plugin {
  return {
    name: 'wjms-offline-sw',
    apply: 'build',
    closeBundle() {
      const files: string[] = [];
      const walk = (dir: string) => {
        for (const name of readdirSync(dir)) {
          const full = join(dir, name);
          if (statSync(full).isDirectory()) walk(full);
          else if (name !== 'sw.js') files.push(relative(dist, full).split('\\').join('/'));
        }
      };
      walk(dist);
      files.sort();
      const hash = createHash('sha256');
      for (const f of files) hash.update(f).update(readFileSync(join(dist, f)));
      const version = hash.digest('hex').slice(0, 12);
      const sw = readFileSync(resolve(here, 'src/sw-template.js'), 'utf8')
        .replace('__VERSION__', version)
        .replace('__PRECACHE__', JSON.stringify(['./', ...files.map((f) => `./${f}`)], null, 2));
      writeFileSync(join(dist, 'sw.js'), sw);
      writeFileSync(join(dist, 'version.json'), JSON.stringify({ version, built: new Date().toISOString() }));
      console.log(`\n  offline service worker (sandy): ${files.length} files, version ${version}`);
    },
  };
}

export default defineConfig({
  root: here,
  base: './',
  build: { target: 'es2020', outDir: dist, emptyOutDir: true },
  server: { fs: { allow: [resolve(here, '..')] } },
  plugins: [offlineServiceWorker()],
});
