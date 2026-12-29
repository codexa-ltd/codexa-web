import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://www.codexaltd.co.uk',
  trailingSlash: 'never',
  build: { format: 'file' },
  integrations: [
    react(),
    // Terms carries the registered office address, so it stays out of search
    sitemap({ filter: (page) => !page.endsWith('/terms') }),
  ],
});
