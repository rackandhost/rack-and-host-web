// Astro 7 Content Collections configuration using glob() loader and astro/zod.
// Sources:
// - https://docs.astro.build/en/guides/content-collections/
// - https://docs.astro.build/en/guides/images/#images-in-content-collections

import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

export const JOURNAL_CATEGORIES = [
  'updates',
  'engineering',
  'design',
  'oss',
  'public',
  'selfhost',
  'studio',
] as const;

const hexColor = z.string().regex(/^#[0-9A-Fa-f]{6}$/);

const highlightSchema = z.object({
  code: z.string(),
  title: z.string(),
  copy: z.string(),
});

const tocEntrySchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  label: z.string(),
});

const products = defineCollection({
  loader: glob({ pattern: '**/[^_]*.{md,mdx}', base: './src/content/products' }),
  schema: ({ image }) =>
    z.object({
      unitId: z.string().regex(/^UNIT-\d{2}$/),
      slot: z.number().int().min(1).max(5),
      name: z.string(),
      domain: z.string(),
      headline: z.string(),
      summary: z.string(),
      version: z.string(),
      releaseDate: z.coerce.date(),
      status: z.enum(['Stable', 'Beta', 'Alpha']),
      license: z.string(),
      runsOn: z.string(),
      containerImage: z.string(),
      accent: hexColor,
      accentInk: hexColor,
      href: z.url(),
      repoHref: z.url(),
      docsHref: z.url(),
      releasesHref: z.url(),
      logo: image(),
      heroScreenshot: image(),
      heroScreenshotAlt: z.string(),
      heroScreenshotId: z.string(),
      heroScreenshotLabel: z.string(),
      heroScreenshotDotColor: hexColor,
      heroScreenshotDotBorder: z.string().optional(),
      heroScreenshotCaption: z.string(),
      screenshots: z.array(
        z.object({
          id: z.string(),
          label: z.string(),
          dotColor: hexColor,
          dotBorder: z.string().optional(),
          caption: z.string(),
          image: image(),
          alt: z.string(),
        }),
      ),
      screenshotCaption: z.string(),
      highlights: z.array(highlightSchema).min(1),
    }),
});

const journal = defineCollection({
  loader: glob({ pattern: '**/[^_]*.{md,mdx}', base: './src/content/journal' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      description: z.string(),
      pubDate: z.coerce.date(),
      updatedDate: z.coerce.date().optional(),
      category: z.enum(JOURNAL_CATEGORIES),
      categoryLabel: z.string(),
      tag: z.string(),
      product: z.string().optional(),
      productAccent: hexColor.optional(),
      version: z.string().optional(),
      heroImage: image().optional(),
      heroImageAlt: z.string().optional(),
      heroImageCaption: z.string().optional(),
      toc: z.array(tocEntrySchema).optional(),
      draft: z.boolean().default(false),
    }),
});

export const collections = { products, journal };
