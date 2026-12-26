// @vitest-environment node
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { APIContext } from 'astro';
import type * as AstroContent from 'astro:content';
import { GET } from '../src/pages/rss.xml';

/**
 * Unit tests for the /rss.xml endpoint.
 * Spec: openspec/changes/rack-and-host-web-v1/specs/journal-and-rss/spec.md
 * Sources:
 * - https://docs.astro.build/en/guides/rss/
 * - https://docs.astro.build/en/guides/testing/
 */

interface MockEntry {
  id: string;
  data: {
    title: string;
    description: string;
    pubDate: Date;
    draft?: boolean;
    categoryLabel?: string;
    category?: string;
  };
}

// The mock swaps in fixture entries so draft filtering and ordering can be
// exercised without adding draft content to the real collection.
const state = vi.hoisted(() => ({ posts: null as MockEntry[] | null }));

vi.mock('astro:content', async (importOriginal) => {
  const actual = await importOriginal<typeof AstroContent>();
  return {
    ...actual,
    getCollection: async (
      collection: 'products' | 'journal',
      filter?: (entry: MockEntry) => boolean,
    ) => {
      if (collection === 'journal' && state.posts) {
        return state.posts.filter((entry) => (filter ? filter(entry) : true));
      }
      return actual.getCollection(
        collection,
        filter as unknown as Parameters<typeof actual.getCollection>[1],
      );
    },
  } as unknown as typeof actual;
});


async function fetchFeed(site: URL | undefined = new URL('https://example.com')) {
  const response = await GET({ site } as unknown as APIContext);
  const xml = await response.text();
  return { response, xml };
}

function extractText(xml: string, tag: string): string | undefined {
  const match = new RegExp(`<${tag}(?: [^>]*)?>([\\s\\S]*?)</${tag}>`).exec(xml);
  return match?.[1];
}

function splitItems(xml: string): string[] {
  return xml
    .split('<item>')
    .slice(1)
    .map((chunk) => chunk.slice(0, chunk.indexOf('</item>')));
}

afterEach(() => {
  state.posts = null;
});

describe('/rss.xml', () => {
  it('returns a valid RSS 2.0 document with the site and language metadata', async () => {
    const { response, xml } = await fetchFeed();

    expect(response.status).toBe(200);
    expect(response.headers.get('content-type')).toContain('xml');
    expect(xml.startsWith('<?xml version="1.0" encoding="UTF-8"?>')).toBe(true);
    expect(xml).toMatch(/<rss version="2\.0">/);
    expect(xml.trimEnd().endsWith('</rss>')).toBe(true);
    expect(extractText(xml, 'title')).toBe('Rack&amp;Host Journal');
    expect(extractText(xml, 'language')).toBe('en-us');
    expect(extractText(xml, 'link')).toBe('https://example.com/');
  });

  it('lists every non-draft journal entry with its absolute link and category', async () => {
    const { xml } = await fetchFeed();
    const items = splitItems(xml);
    const [item = ''] = items;

    expect(items).toHaveLength(2);
    expect(extractText(item, 'title')).toBe('Mando v3.0.1: Node 24 and dependency updates');
    expect(extractText(item, 'link')).toBe('https://example.com/journal/mando-v3-0-1/');
    expect(extractText(items[1] ?? '', 'title')).toBe('Mando v3.0.0: a new look');
    expect(extractText(item, 'category')).toBe('Product update');
    expect(extractText(item, 'pubDate')).toBeTruthy();
  });

  it('excludes drafts and sorts published entries newest first', async () => {
    state.posts = [
      {
        id: 'older',
        data: {
          title: 'Older entry',
          description: 'Published first.',
          pubDate: new Date('2026-01-01T00:00:00Z'),
          categoryLabel: 'Engineering',
          draft: false,
        },
      },
      {
        id: 'unpublished',
        data: {
          title: 'Draft entry',
          description: 'Should not be listed.',
          pubDate: new Date('2026-03-01T00:00:00Z'),
          categoryLabel: 'Engineering',
          draft: true,
        },
      },
      {
        id: 'newer',
        data: {
          title: 'Newer entry',
          description: 'Published second.',
          pubDate: new Date('2026-02-01T00:00:00Z'),
          categoryLabel: 'Engineering',
          draft: false,
        },
      },
    ];

    const { xml } = await fetchFeed();
    const items = splitItems(xml);
    const titles = items.map((item) => extractText(item, 'title'));
    const links = items.map((item) => extractText(item, 'link'));

    expect(titles).toEqual(['Newer entry', 'Older entry']);
    expect(links).toEqual([
      'https://example.com/journal/newer/',
      'https://example.com/journal/older/',
    ]);
  });
});
