// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { getCollection } from 'astro:content';
import { z } from 'astro/zod';
import { collections, JOURNAL_CATEGORIES } from '../src/content.config';

/**
 * Unit tests for the products and journal Content Collections.
 * Spec: openspec/changes/rack-and-host-web-v1/specs/journal-and-rss/spec.md
 * Sources:
 * - https://docs.astro.build/en/guides/content-collections/
 * - https://docs.astro.build/en/reference/modules/astro-content/
 * - https://docs.astro.build/en/guides/testing/
 */

type SchemaFactory = (context: { image: () => z.ZodType }) => z.ZodType;

const schemaContext = { image: () => z.string() as unknown as z.ZodType };

const productsSchema = (collections.products.schema as unknown as SchemaFactory)(schemaContext);
const journalSchema = (collections.journal.schema as unknown as SchemaFactory)(schemaContext);

const validProduct = {
  unitId: 'UNIT-01',
  slot: 1,
  name: 'Mando',
  domain: 'getmando.rackandhost.com',
  headline: 'A calmer home for your self-hosted apps.',
  summary: 'An open-source, design-focused dashboard for homelabs.',
  version: 'v3.0.0',
  releaseDate: '2026-12-06',
  status: 'Stable',
  license: 'GPL-3.0',
  runsOn: 'Docker · Kubernetes',
  containerImage: 'ghcr.io/rackandhost/getmando',
  accent: '#CBA6F7',
  accentInk: '#11111B',
  href: 'https://getmando.rackandhost.com',
  repoHref: 'https://github.com/rackandhost/getmando',
  docsHref: 'https://github.com/rackandhost/getmando#readme',
  releasesHref: 'https://getmando.rackandhost.com/releases',
  logo: 'mando-logo.png',
  heroScreenshot: 'mando-v3-dashboard-mocha.jpg',
  heroScreenshotAlt: 'The Mando v3 dashboard in the Catppuccin Mocha theme',
  heroScreenshotId: 'mocha',
  heroScreenshotLabel: 'Mocha',
  heroScreenshotDotColor: '#CBA6F7',
  heroScreenshotDotBorder: 'rgba(17, 17, 27, 0.25)',
  heroScreenshotCaption: 'Real screenshots · Mando v3 · Dashboard · Sidebar · Catppuccin Mocha',
  screenshots: [
    {
      id: 'dark',
      label: 'Dark',
      dotColor: '#1F2335',
      dotBorder: 'rgba(205, 214, 244, 0.35)',
      caption: 'Real screenshots · Mando v3 · Dashboard · Dark theme',
      image: 'mando-v3-dark.jpg',
      alt: 'Mando v3 in the Dark theme',
    },
  ],
  screenshotCaption: 'Mando v3 · Mocha, Dark, Light and the configurator',
  highlights: [
    {
      code: '01 · Layout',
      title: 'Sidebar or top bar',
      copy: 'Both layouts ship in v3 and adapt to tablet and phone.',
    },
  ],
};

const validJournalEntry = {
  title: 'Mando v3.0.0: a new look',
  description: 'A redesigned dashboard and configurator.',
  pubDate: '2026-12-06',
  category: 'updates',
  categoryLabel: 'Product update',
  tag: 'Mando · Release',
};

describe('products collection', () => {
  it('loads Mando as UNIT-01 with its published metadata', async () => {
    const products = await getCollection('products');

    expect(products.length).toBeGreaterThanOrEqual(1);

    const mandoEntry = products.find((entry) => entry.data.unitId === 'UNIT-01');
    expect(mandoEntry).toBeDefined();
    expect(mandoEntry?.id).toBe('mando');
    expect(mandoEntry?.data).toMatchObject({
      slot: 1,
      name: 'Mando',
      version: 'v3.0.0',
      status: 'Stable',
      license: 'GPL-3.0',
      accent: '#CBA6F7',
      href: 'https://getmando.rackandhost.com',
      heroScreenshotId: 'mocha',
    });
    expect(mandoEntry?.data.releaseDate).toBeInstanceOf(Date);
    expect(mandoEntry?.data.screenshots.map((shot) => shot.id)).toEqual([
      'dark',
      'light',
      'configurator',
    ]);
    expect(mandoEntry?.data.highlights).toHaveLength(3);
  });

  it('assigns every product a unique slot inside the five-bay rack', async () => {
    const products = await getCollection('products');
    const slots = products.map((entry) => entry.data.slot);

    expect(new Set(slots).size).toBe(slots.length);
    for (const slot of slots) {
      expect(slot).toBeGreaterThanOrEqual(1);
      expect(slot).toBeLessThanOrEqual(5);
    }
  });

  it('accepts a complete product frontmatter object', () => {
    const result = productsSchema.safeParse(validProduct);

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data).toMatchObject({ unitId: 'UNIT-01', slot: 1, accent: '#CBA6F7' });
    }
  });

  it('rejects products outside the five slots and malformed identifiers or colors', () => {
    expect(productsSchema.safeParse({ ...validProduct, slot: 6 }).success).toBe(false);
    expect(productsSchema.safeParse({ ...validProduct, unitId: 'UNIT-1' }).success).toBe(false);
    expect(productsSchema.safeParse({ ...validProduct, accent: '#CBA6F' }).success).toBe(false);
    expect(productsSchema.safeParse({ ...validProduct, status: 'Preview' }).success).toBe(false);
    expect(productsSchema.safeParse({ ...validProduct, highlights: [] }).success).toBe(false);
    expect(
      productsSchema.safeParse({ ...validProduct, heroScreenshotDotColor: 'purple' }).success,
    ).toBe(false);
  });
});

describe('journal collection', () => {
  it('loads the Mando v3.0.0 entry with a typed publication date', async () => {
    const posts = await getCollection('journal');
    const entry = posts.find((post) => post.id === 'mando-v3-0-0');

    expect(entry).toBeDefined();
    expect(entry?.data).toMatchObject({
      title: 'Mando v3.0.0: a new look',
      category: 'updates',
      categoryLabel: 'Product update',
      draft: false,
    });
    expect(entry?.data.pubDate).toBeInstanceOf(Date);
  });

  it('only uses categories declared in JOURNAL_CATEGORIES', async () => {
    const posts = await getCollection('journal');

    for (const post of posts) {
      expect(JOURNAL_CATEGORIES).toContain(post.data.category);
    }
  });

  it('defaults draft to false when the field is omitted and accepts valid toc entries', () => {
    const result = journalSchema.safeParse({
      ...validJournalEntry,
      toc: [{ id: 'new', label: "What's new" }],
      externalUrl: 'https://example.com/ignored',
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data).toMatchObject({
        draft: false,
        category: 'updates',
        toc: [{ id: 'new', label: "What's new" }],
      });
      expect('externalUrl' in (result.data as Record<string, unknown>)).toBe(false);
    }
  });

  it('rejects entries missing required fields or using an unknown category or invalid toc id', () => {
    expect(journalSchema.safeParse({ ...validJournalEntry, title: undefined }).success).toBe(false);
    expect(journalSchema.safeParse({ ...validJournalEntry, pubDate: undefined }).success).toBe(
      false,
    );
    expect(journalSchema.safeParse({ ...validJournalEntry, category: 'news' }).success).toBe(false);
    expect(
      journalSchema.safeParse({
        ...validJournalEntry,
        toc: [{ id: 'Invalid ID!', label: 'Bad' }],
      }).success,
    ).toBe(false);
  });
});
