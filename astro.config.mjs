// @ts-check
import { defineConfig } from 'astro/config';

import react from '@astrojs/react';

// https://astro.build/config
export default defineConfig({
  // TODO: Replace this with the production URL once the site is deployed.
  site: 'https://example.com',
  integrations: [react()]
});
