import tailwindcss from '@tailwindcss/postcss';
import vinext, { type NextConfig } from 'vinext';
import { defineConfig } from 'vite';
import { SITE_URL } from './src/lib/site.mjs';

const nextConfig: NextConfig = {
  output: 'export',
  images: { unoptimized: true },
  // Pages already mounts the root route at the repository path. Only prefix assets.
  assetPrefix: process.env.GITHUB_PAGES === 'true' ? SITE_URL.slice(0, -1) : '',
};

export default defineConfig(({ isPreview }) => ({
  // Preview generated HTML directly; Vinext middleware only knows app routes.
  appType: isPreview ? 'mpa' : undefined,
  css: { postcss: { plugins: [tailwindcss()] } },
  plugins: isPreview ? [] : [vinext({ nextConfig })],
}));
