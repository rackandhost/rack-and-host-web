// @vitest-environment node
import { afterEach, describe, expect, it, vi } from 'vitest';
import type * as AstroContent from 'astro:content';
import { getOrderedProducts, getPublishedJournalPosts } from '../src/lib/content';
import { formatIsoDate, formatLongDate, formatShortDate } from '../src/lib/format';

/**
 * Unit tests for shared date formatters and Content Collection query helpers.
 * Spec: openspec/changes/v1-assets-and-code-cleanup/specs/journal-and-rss/spec.md
 */

interface MockProductEntry {
  id: string;
  data: { slot: number; unitId: string; name: string };
}

interface MockJournalEntry {
  id: string;
  data: { title: string; pubDate: Date; draft: boolean };
}

const overrides = vi.hoisted(() => ({
  products: null as MockProductEntry[] | null,
  journal: null as MockJournalEntry[] | null,
}));

vi.mock('astro:content', async (importOriginal) => {
  const actual = await importOriginal<typeof AstroContent>();
  return {
    ...actual,
    getCollection: async (
      collection: 'products' | 'journal',
      filter?: (entry: MockProductEntry | MockJournalEntry) => boolean,
    ) => {
      if (collection === 'products' && overrides.products) {
        return overrides.products.filter((entry) => (filter ? filter(entry) : true));
      }
      if (collection === 'journal' && overrides.journal) {
        return overrides.journal.filter((entry) => (filter ? filter(entry) : true));
      }
      return actual.getCollection(
        collection,
        filter as unknown as Parameters<typeof actual.getCollection>[1],
      );
    },
  } as unknown as typeof actual;
});

afterEach(() => {
  overrides.products = null;
  overrides.journal = null;
});

describe('format helpers', () => {
  it('formats short dates in UTC regardless of host timezone', () => {
    expect(formatShortDate(new Date('2026-12-06T00:00:00Z'))).toBe('Dec 6, 2026');
    expect(formatShortDate(new Date('2026-01-01T00:30:00Z'))).toBe('Jan 1, 2026');
  });

  it('formats long dates in UTC regardless of host timezone', () => {
    expect(formatLongDate(new Date('2026-12-06T00:00:00Z'))).toBe('December 6, 2026');
    expect(formatLongDate(new Date('2026-01-01T00:30:00Z'))).toBe('January 1, 2026');
  });

  it('formats ISO YYYY-MM-DD dates in UTC', () => {
    expect(formatIsoDate(new Date('2026-12-06T23:59:59Z'))).toBe('2026-12-06');
    expect(formatIsoDate(new Date('2026-01-01T00:30:00Z'))).toBe('2026-01-01');
  });
});

describe('content helpers', () => {
  it('sorts products ascending by slot', async () => {
    overrides.products = [
      { id: 'third', data: { slot: 3, unitId: 'UNIT-03', name: 'Third' } },
      { id: 'first', data: { slot: 1, unitId: 'UNIT-01', name: 'First' } },
      { id: 'second', data: { slot: 2, unitId: 'UNIT-02', name: 'Second' } },
    ];

    const sorted = await getOrderedProducts();
    expect(sorted.map((entry) => entry.data.slot)).toEqual([1, 2, 3]);
    expect(sorted.map((entry) => entry.id)).toEqual(['first', 'second', 'third']);
  });

  it('loads real products ordered by slot when unmocked', async () => {
    const products = await getOrderedProducts();
    expect(products.length).toBeGreaterThanOrEqual(1);
    expect(products[0].id).toBe('mando');
    expect(products[0].data.slot).toBe(1);
  });

  it('excludes draft journal entries and sorts newest first', async () => {
    overrides.journal = [
      {
        id: 'older',
        data: { title: 'Older', pubDate: new Date('2026-01-15T00:00:00Z'), draft: false },
      },
      {
        id: 'secret-draft',
        data: { title: 'Draft', pubDate: new Date('2026-12-20T00:00:00Z'), draft: true },
      },
      {
        id: 'newer',
        data: { title: 'Newer', pubDate: new Date('2026-06-01T00:00:00Z'), draft: false },
      },
    ];

    const posts = await getPublishedJournalPosts();
    expect(posts.map((post) => post.id)).toEqual(['newer', 'older']);
  });

  it('loads published real journal entries when unmocked', async () => {
    const posts = await getPublishedJournalPosts();
    expect(posts.length).toBeGreaterThanOrEqual(1);
    expect(posts.every((post) => !post.data.draft)).toBe(true);
    expect(posts[0].id).toBe('mando-v3-0-0');
  });
});
