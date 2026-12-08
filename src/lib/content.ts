// Typed Content Collection queries for products and journal entries.
// Source: https://docs.astro.build/en/reference/modules/astro-content/
import { getCollection, type CollectionEntry } from 'astro:content';

/** Returns all products ordered ascending by their rack slot. */
export async function getOrderedProducts(): Promise<CollectionEntry<'products'>[]> {
  const entries = await getCollection('products');
  return entries.sort((a, b) => a.data.slot - b.data.slot);
}

/** Returns published (non-draft) journal entries ordered newest first. */
export async function getPublishedJournalPosts(): Promise<CollectionEntry<'journal'>[]> {
  const entries = await getCollection('journal', ({ data }) => !data.draft);
  return entries.sort((a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf());
}
