import rss from '@astrojs/rss';
import { getCollection } from 'astro:content';

export async function GET(context) {
  const posts = await getCollection('blogs', ({ data }) => !data.draft);

  return rss({
    title: 'Owais Raza — Blogs',
    description: 'Writing, project notes, and ideas from Owais Raza.',
    site: context.site,
    items: posts.map((post) => ({
      title: post.data.title,
      description: post.data.description,
      pubDate: post.data.pubDate,
      link: new URL(`${import.meta.env.BASE_URL}blogs/${post.id}/`, context.site).toString(),
    })),
    customData: '<language>en-us</language>',
  });
}
