// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { readdir, readFile, unlink } from 'node:fs/promises';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { site } from './src/data/site.ts';

/**
 * Astro copies every imported original photo into dist/_astro even when only
 * the resized versions are used. This removes originals no page refers to, so
 * full-resolution files are never published.
 */
const pruneOriginals = () => ({
  name: 'prune-unused-originals',
  hooks: {
    'astro:build:done': async ({ dir, logger }) => {
      const out = fileURLToPath(dir);
      const assets = join(out, '_astro');
      const texts = [];
      const walk = async (d) => {
        for (const e of await readdir(d, { withFileTypes: true })) {
          const p = join(d, e.name);
          if (e.isDirectory()) await walk(p);
          else if (/\.(html|xml|css|js|json|txt)$/.test(e.name)) texts.push(await readFile(p, 'utf8'));
        }
      };
      await walk(out);
      const corpus = texts.join('\n');
      let removed = 0;
      for (const f of await readdir(assets)) {
        if (/\.(jpe?g|png|tiff?)$/i.test(f) && !corpus.includes(f)) {
          await unlink(join(assets, f));
          removed++;
        }
      }
      logger.info(`Removed ${removed} unused original image(s).`);
    },
  },
});

/** Projects marked `placeholder: true` are kept out of the sitemap (they are also noindex). */
const projectsDir = new URL('./src/content/projects/', import.meta.url);
const placeholderSlugs = readdirSync(projectsDir)
  .filter((f) => f.endsWith('.md'))
  .filter((f) => /^placeholder:\s*true\s*$/m.test(readFileSync(new URL(f, projectsDir), 'utf8')))
  .map((f) => f.replace(/\.md$/, ''));

export default defineConfig({
  site: site.url,
  trailingSlash: 'always',
  integrations: [
    sitemap({ filter: (page) => !placeholderSlugs.some((slug) => page.includes(`/work/${slug}/`)) }),
    pruneOriginals(),
  ],
  prefetch: { prefetchAll: true, defaultStrategy: 'hover' },
});
