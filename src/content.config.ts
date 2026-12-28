import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

/**
 * PROJECTS — one Markdown file per series/film in src/content/projects/.
 * The file name becomes the URL: westside.md → /work/westside/
 * See README.md for a copy-paste template.
 */
const projects = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/projects' }),
  schema: ({ image }) => {
    const photo = z.object({
      src: image(),
      alt: z.string(),
      /** Width on the 12-column desktop grid (1–12). Mobile is always full width. */
      span: z.number().int().min(1).max(12).default(12),
      /** Optional starting column (1–12) — use it to create asymmetric offsets. */
      start: z.number().int().min(1).max(12).optional(),
      caption: z.string().optional(),
    });

    return z.object({
      title: z.string(),
      /** First category is the primary medium shown on cards. */
      categories: z.array(z.enum(['photography', 'film', 'personal'])).min(1),
      year: z.number().int().optional(),
      /** Short introduction (1–2 sentences). */
      summary: z.string(),
      /** Position in the archive — lower comes first. */
      order: z.number(),
      /** Featured projects appear on the homepage. */
      featured: z.boolean().default(false),
      /** Marks an entry that is waiting for real material. Shown with a visible label. */
      placeholder: z.boolean().default(false),
      /** Drafts are built nowhere. */
      draft: z.boolean().default(false),

      cover: image().optional(),
      coverAlt: z.string().default(''),
      gallery: z.array(photo).default([]),
      closing: photo.omit({ span: true, start: true }).optional(),

      video: z
        .object({
          provider: z.enum(['youtube', 'vimeo', 'file']),
          /** YouTube/Vimeo video id, or a path like /video/my-film.mp4 for "file". */
          id: z.string(),
          /** Width / height of the film, e.g. "16 / 9" or "2.39 / 1". */
          ratio: z.string().default('16 / 9'),
        })
        .optional(),

      role: z.string().optional(),
      credits: z.array(z.object({ role: z.string(), name: z.string() })).default([]),
      location: z.string().optional(),
      equipment: z.string().optional(),
    });
  },
});

export const collections = { projects };
