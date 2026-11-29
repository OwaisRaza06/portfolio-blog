# Writing a blog post

1. Copy `_template.mdx` and rename the copy to a short, lowercase filename such as `attention-in-small-models.mdx`.
2. Fill in `title`, `description`, and `pubDate` at the top. The filename becomes the URL, so that example is published at `/blogs/attention-in-small-models/`.
3. Replace the template body with your writing. Use `$...$` for inline equations and `$$...$$` for display equations. Put images in a sibling `images/` folder and link them with a relative Markdown image path, for example `![Describe the diagram](./images/diagram.png)`.
4. Leave `draft: true` while writing. Remove the line or set it to `false` to include the post in the blog list, article pages, and RSS feed.
5. Commit and push the `.mdx` file and its images. GitHub Pages rebuilds the site and publishes the post.

Posts are ordered newest first. Supported frontmatter fields are `title`, `description`, `pubDate`, optional `updatedDate`, optional `tags`, and optional `draft`.
