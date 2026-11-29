import rss from '@astrojs/rss';
import { getCollection } from 'astro:content';

export async function GET(context) {
  const posts = await getCollection('blogs', ({ data }) => !data.draft);
  const baseUrl = import.meta.env.BASE_URL.endsWith('/')
    ? import.meta.env.BASE_URL
    : `${import.meta.env.BASE_URL}/`;
  const siteUrl = new URL(baseUrl, context.site);

  return rss({
    title: 'Owais Raza — Blogs',
    description: 'Writing, project notes, and ideas from Owais Raza.',
    site: siteUrl,
    items: posts.map((post) => ({
      title: post.data.title,
      description: post.data.description,
      pubDate: post.data.pubDate,
      link: new URL(`${baseUrl}blogs/${post.id}/`, context.site).toString(),
    })),
    customData: '<language>en-us</language>',
  });
}
