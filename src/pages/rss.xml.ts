import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { getCollection } from 'astro:content';

export async function GET(context: APIContext) {
  const posts = (await getCollection('journal', ({ data }) => !data.draft)).sort(
    (a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf(),
  );

  return rss({
    title: 'Rack&Host Journal',
    description:
      'Product updates, engineering, design and the rest of building small software in public.',
    site: context.site ?? new URL('https://rackandhost.com'),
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
