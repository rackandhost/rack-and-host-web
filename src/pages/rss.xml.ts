import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { SITE } from '../data/site';
import { getPublishedJournalPosts } from '../lib/content';

export async function GET(context: APIContext) {
  const posts = await getPublishedJournalPosts();

  return rss({
    title: SITE.journalTitle,
    description: SITE.journalDescription,
    site: context.site ?? new URL(SITE.url),
    items: posts.map((post) => ({
      title: post.data.title,
      description: post.data.description,
      pubDate: post.data.pubDate,
      link: `/journal/${post.id}/`,
      categories: [post.data.categoryLabel],
    })),
    customData: '<language>en-us</language>',
  });
}
