import rss from '@astrojs/rss';

export function GET(context) {
	return rss({
		title: 'Owais Raza — Blogs',
		description: 'Writing, project notes, and ideas from Owais Raza.',
		site: context.site,
		// TODO: Connect this list to published blog entries when the blog collection is added.
		items: [],
		customData: '<language>en-us</language>',
	});
}
