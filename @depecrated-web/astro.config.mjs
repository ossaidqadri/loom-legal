// @ts-check
import { defineConfig } from 'astro/config';

import react from '@astrojs/react';

import tailwindcss from '@tailwindcss/vite';

import vercel from '@astrojs/vercel';
import node from '@astrojs/node';

// Determine which adapter to use based on environment
const isVercel = process.env.VERCEL === '1' || process.env.VERCEL_ENV;
const isGCP = process.env.GOOGLE_CLOUD_PROJECT || process.env.GCP_PROJECT;

// Select adapter based on environment
let adapter;
if (isVercel) {
  adapter = vercel({});
} else if (isGCP) {
  adapter = node({ mode: 'standalone' });
} else {
  // Default fallback (you can choose which one)
  adapter = node({ mode: 'standalone' });
}

// https://astro.build/config
export default defineConfig({
  integrations: [react({
    reactStrictMode: false,
  })],
  output: 'server',

  vite: {
    plugins: [tailwindcss()]
  },

  adapter: adapter
});