// @ts-check
import { defineConfig } from 'astro/config';

import react from '@astrojs/react';
import vercel from '@astrojs/vercel/serverless'; // Updated to use the serverless adapter
import node from '@astrojs/node'; // Import the node adapter for GCP

// https://astro.build/config
export default defineConfig({
  integrations: [react()],
  output: 'server',

  vite: {
    // You can remove the tailwindcss plugin here as it's typically handled
    // by the Astro integration, which you didn't include. If you need it
    // for framework components, you'll want to add it back and ensure your
    // setup is correct.
  },

  adapter: process.env.GOOGLE_CLOUD_PROJECT ? node({
    // Optional: You can configure the node adapter here if needed.
    // For example, to set a specific port or host.
  }) : vercel()
});
