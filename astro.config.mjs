// @ts-check
import { defineConfig } from 'astro/config';

import { unified } from '@astrojs/markdown-remark';
import mdx from '@astrojs/mdx';
import react from '@astrojs/react';
import rehypeKatex from 'rehype-katex';
import remarkMath from 'remark-math';

// https://astro.build/config
export default defineConfig({
  // TODO: Replace this with the production URL once the site is deployed.
  site: 'https://owaisraza06.github.io',
  base: '/portfolio-blog',
  integrations: [
    react(),
    mdx({
      processor: unified({
        remarkPlugins: [remarkMath],
        rehypePlugins: [[rehypeKatex, { strict: 'ignore' }]],
      }),
    }),
  ],
});
