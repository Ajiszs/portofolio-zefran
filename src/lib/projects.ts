import { getCollection, type CollectionEntry } from 'astro:content';

export type Project = CollectionEntry<'projects'>;
export type Category = Project['data']['categories'][number];

export const categoryLabels: Record<Category, string> = {
  film: 'Video & Film',
  photography: 'Photography',
  personal: 'Experiments',
};

/** All published projects, in archive order. */
export async function getProjects(): Promise<Project[]> {
  const all = await getCollection('projects', ({ data }) => !data.draft);
  return all.sort((a, b) => a.data.order - b.data.order);
}

export const isFilm = (p: Project) => p.data.categories[0] === 'film';

/** Two-digit archive number, e.g. "03". */
export const pad = (n: number) => String(n).padStart(2, '0');

export const primaryLabel = (p: Project) => categoryLabels[p.data.categories[0]];

export const yearLabel = (p: Project) => (p.data.year ? String(p.data.year) : '');

/** "Video & Film · 2026" */
export const mediumYear = (p: Project) => [primaryLabel(p), yearLabel(p)].filter(Boolean).join(' · ');

/** Number of frames in a photo series (cover + gallery + closing). */
export const frameCount = (p: Project) =>
  (p.data.cover ? 1 : 0) + p.data.gallery.length + (p.data.closing ? 1 : 0);
