## Development

When starting the dev server, use background mode:

```
astro dev --background
```

Manage the background server with `astro dev stop`, `astro dev status`, and `astro dev logs`.

## Documentation

Full documentation: https://docs.astro.build

Consult these guides before working on related tasks:

- [Adding pages, dynamic routes, or middleware](https://docs.astro.build/en/guides/routing/)
- [Working with Astro components](https://docs.astro.build/en/basics/astro-components/)
- [Using React, Vue, Svelte, or other framework components](https://docs.astro.build/en/guides/framework-components/)
- [Adding or managing content](https://docs.astro.build/en/guides/content-collections/)
- [Adding styles or using Tailwind](https://docs.astro.build/en/guides/styling/)
- [Supporting multiple languages](https://docs.astro.build/en/guides/internationalization/)

## Repository overview

Personal portfolio, blog, and knowledge-dump site for Owais Raza. The intended visual direction is simple and retro. This is an early conversion of the Astro Basics starter: the homepage has custom content, while other routes and starter files remain incomplete or unused.

- **Stack:** Astro 7.4.13, static HTML/CSS, ES modules, strict TypeScript configuration.
- **Runtime:** Node `>=22.23.4`; dependencies are locked with npm lockfile version 3.
- **Configured:** React and MDX integrations, a Markdown/MDX content collection with KaTeX math, and a static RSS endpoint.
- **Not configured:** Tailwind integration, adapters, middleware, tests, linting, or formatting.
- **Routing:** file-based routes in `src/pages/`, including static blog routes generated from content; there is no middleware.

## Commands

Run from the repository root:

| Command | Purpose |
| --- | --- |
| `npm ci` | Install exactly the locked dependencies. |
| `npm run dev` | Start Astro locally, normally at `http://localhost:4321` (use background mode per above). |
| `npm run build` | Generate the production site in `dist/`. |
| `npm run preview` | Serve the production build locally. |
| `npm run astro -- --help` | Inspect additional Astro CLI commands. |

## File map

### Root and tooling

| Path | Role |
| --- | --- |
| `AGENTS.md` | Agent workflow, repository map, and maintenance notes; keep it at or below 150 lines. |
| `README.md` | Original Astro Basics onboarding and generic commands. Its tree is stale: it omits the custom routes and newer assets. |
| `package.json` | Package metadata, Node requirement, Astro dependency, and `dev`, `build`, `preview`, `astro` scripts. |
| `package-lock.json` | Reproducible npm dependency graph; Astro resolves to 7.4.13. Do not hand-edit. |
| `astro.config.mjs` | Astro config for React and MDX; MDX uses remark-math and rehype-katex through the Unified processor. |
| `tsconfig.json` | Extends Astro's strict preset, includes generated types and all files, excludes `dist/`. |
| `.gitignore` | Ignores builds, `.astro/`, dependencies, logs, local env files, and editor/OS artifacts. |
| `.vscode/extensions.json` | Recommends the official Astro VS Code extension. |
| `.vscode/launch.json` | Adds a “Development server” launch task running `./node_modules/.bin/astro dev`. |

### Pages and components

| Path | Role |
| --- | --- |
| `src/pages/index.astro` | `/`: portfolio homepage content wrapped in the shared layout; includes about text and placeholder blog, project, and paper sections. |
| `src/pages/blogs.astro` | `/blogs`: lists published MDX posts newest first, with title, summary, date, and article link. |
| `src/pages/blogs/[slug].astro` | `/blogs/<slug>/`: centered long-form article page generated from published blog entries without the sidebar. |
| `src/pages/projects.astro` | `/projects`: placeholder Projects page using the shared layout and active navigation state. |
| `src/pages/workspace.astro` | `/workspace`: “My Workspace - Coming Soon” page using the shared layout and active navigation state. |
| `src/pages/anime.astro` | `/anime`: standalone “my anime” heading page; it does not use the shared site layout. |
| `src/pages/rss.xml.js` | `/rss.xml`: RSS feed generated from published blog entries. |
| `src/content.config.ts` | Defines the `blogs` content collection and validates MDX post frontmatter. |
| `src/content/blogs/` | Blog source directory; add one `.mdx` file per post. `_template.mdx` is a hidden draft and `README.md` explains authoring. |
| `src/layouts/Layout.astro` | Shared HTML shell for the homepage and main pages; sets page title/optional description and viewport metadata, renders an optional sidebar and page slot, and mounts the desktop BlobCursor. |
| `src/components/Sidebar.astro` | Shared profile, navigation, social links, RSS link, theme toggle, and responsive mobile menu; receives the active page as a prop. |
| `src/components/BlobCursor.tsx` | React Bits Three.js liquid-metal cursor, hydrated for fine pointers when reduced motion is not requested. |
| `src/components/HalftoneReveal.tsx` | Interactive WebGL halftone image used beside the homepage introduction. |
| `src/components/Welcome.astro` | Unused, self-contained Astro 7 welcome/news component with external links, starter styling, and responsive rules. Safe to remove only with its exclusive assets. |

The homepage, blogs, projects, and workspace pages use `Layout.astro` and the shared `Sidebar.astro`. The anime page remains separate. Global styles are imported by the shared layout.

### Assets

| Path | Role |
| --- | --- |
| `src/assets/x-twitter-icon.svg` | Font Awesome Free 7.3.1 X icon imported by the shared sidebar. |
| `src/assets/astro.svg` | Astro wordmark used only by `Welcome.astro`. |
| `src/assets/background.svg` | Large blurred-gradient background artwork used only by `Welcome.astro`. |
| `public/favicon.svg` | Astro mark that switches black/white with the preferred color scheme; linked by the unused layout. |
| `public/favicon.ico` | Fallback favicon linked by the unused layout; despite its extension, the file contains a 32×32 PNG. |

Imported `src/assets/` files are processed by Astro and rendered via their `.src` URL. Files in `public/` are copied as-is and addressed from `/`.

### Styles

| Path | Role |
| --- | --- |
| `src/styles/index.css` | Global site layout, shared sidebar, theme, and responsive navigation styles; imported by `Layout.astro`. |
| `src/styles/blogs.css` | Responsive blog index and centered article reading styles. |
| `src/styles/BlobCursor.css` | Canvas sizing and overlay positioning for `BlobCursor.tsx`. |
| `src/styles/HalftoneReveal.css` | Canvas sizing for `HalftoneReveal.tsx`. |
| `src/styles/DitherVeil.css` | Styles for the unused DitherVeil React component. |

### Blog authoring

- Add posts as `.mdx` files under `src/content/blogs/`; the filename becomes the URL slug.
- Required frontmatter: `title`, `description`, and `pubDate`. Optional fields: `updatedDate`, `tags`, and `draft`.
- Posts marked `draft: true` are excluded from the listing, generated pages, and RSS. Omit `draft` or set it to `false` to publish.
- Use `$...$` for inline math and `$$...$$` for display equations. Store images with the post and reference them with relative Markdown image paths.
- A push to GitHub Pages rebuilds the collection and publishes new entries.

### Generated files

- `.astro/types.d.ts`: generated Astro client type reference used by `tsconfig.json`.
- `.astro/dev.json`: transient dev-server PID, port, URLs, and startup state.
- `.astro/settings.json`: Astro's local update-check timestamp.
- `.astro/collections/`: empty generated content-collection directory.
- `.astro/` and `dist/` are generated and gitignored; do not edit or commit them. `node_modules/` is installed output, not source.

## Current implementation details

- `Layout.astro` supplies the document head, viewport metadata, shared sidebar, main content area, theme initialization, and cursor effect on the primary pages.
- The site uses a full-height flex layout with a desktop sidebar and a collapsible mobile navbar at widths up to 760px.
- The shared sidebar receives an `activePage` prop to mark the current Home, Projects, Blogs, or Workspace link.
- The site palette uses `azure`, `antiquewhite`, and `aquamarine`; typography requests Google Fonts' `Agrave Pro` with a cursive fallback.
- The profile photo and font are remote resources, so their rendering depends on third-party availability.
- The BlobCursor uses Three.js and is loaded for fine-pointer devices when reduced motion is not requested; touch and reduced-motion devices keep their normal cursor.
- Main pages contain placeholder prose rather than data-driven posts, projects, papers, or knowledge entries. The RSS feed currently has no items.
- External social links open new tabs and have accessible labels.

## Working conventions

- Preserve the simple, retro, content-first direction; avoid adding frameworks or styling systems unless needed.
- Add a file under `src/pages/` to create a route. Reuse or deliberately extend `Layout.astro` when introducing shared metadata/navigation.
- Put reusable UI in `src/components/`, processed images/icons in `src/assets/`, and unprocessed root-served files in `public/`.
- Keep styles near components unless a true global design system is introduced. Check narrow screens when changing the fixed-width sidebar layout.
- For real blog/knowledge content, prefer Astro content collections rather than hard-coding every entry into page markup; consult the guide above first.
- Do not edit generated files or the lockfile manually. Keep this map synchronized when files, routes, or architecture change.
- Run `npm run build` after changes and manually check `/`, `/blogs`, `/projects`, and `/workspace`; no automated test or lint command is currently configured.
