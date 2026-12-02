import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { defineConfig, type Plugin } from 'vite';

/**
 * Writes dist/sw.js after every build: a service worker that pre-caches every file of the
 * build so the game plays offline. Its version is a hash of the build, so any change to the
 * game changes sw.js, which is how installed copies notice an update.
 */
function offlineServiceWorker(): Plugin {
  return {
    name: 'jerry-offline-sw',
    apply: 'build',
    closeBundle() {
      const dist = 'dist';
      const files: string[] = [];
      const walk = (dir: string) => {
        for (const name of readdirSync(dir)) {
          const full = join(dir, name);
          // sandy/ only holds the redirect left from when Sandy was a separate app: not cached.
          if (statSync(full).isDirectory()) { if (relative(dist, full) !== 'sandy') walk(full); }
          else if (name !== 'sw.js') files.push(relative(dist, full).split('\\').join('/'));
        }
      };
      walk(dist);
      files.sort();
      const hash = createHash('sha256');
      for (const f of files) hash.update(f).update(readFileSync(join(dist, f)));
      const version = hash.digest('hex').slice(0, 12);
      const template = readFileSync('src/sw-template.js', 'utf8');
      const sw = template
        .replace('__VERSION__', version)
        .replace('__PRECACHE__', JSON.stringify(['./', ...files.map((f) => `./${f}`)], null, 2));
      writeFileSync(join(dist, 'sw.js'), sw);
      writeFileSync(join(dist, 'version.json'), JSON.stringify({ version, built: new Date().toISOString() }));
      console.log(`\n  offline service worker: ${files.length} files, version ${version}`);
    },
  };
}

// Relative base so the built app works from any folder (GitHub Pages, a subpath, or a static host).
export default defineConfig({
  base: './',
  build: { target: 'es2020' },
  plugins: [offlineServiceWorker()],
});
