import path from 'path';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';
import { PRODUCTION_AUTH_ORIGIN } from './src/lib/auth-redirect';

import runtimeErrorOverlay from '@replit/vite-plugin-runtime-error-modal';

const rawPort = process.env.PORT;

if (!rawPort) {
  throw new Error(
    'PORT environment variable is required but was not provided.',
  );
}

const port = Number(rawPort);

if (Number.isNaN(port) || port <= 0) {
  throw new Error(`Invalid PORT value: "${rawPort}"`);
}

const basePath = process.env.BASE_PATH;

if (!basePath) {
  throw new Error(
    'BASE_PATH environment variable is required but was not provided.',
  );
}

const supabaseUrl = process.env.SUPABASE_URL || "";
const supabaseKey = process.env.SUPABASE_PUBLISHABLE_KEY || "";
if (supabaseKey && !supabaseKey.startsWith("sb_publishable_")) {
  // Legacy JWTs are deliberately not accepted: avoids accidentally bundling service_role.
  throw new Error("SUPABASE_PUBLISHABLE_KEY must be a Supabase sb_publishable key, never a secret key.");
}
if (supabaseUrl && new URL(supabaseUrl).protocol !== "https:") {
  throw new Error("SUPABASE_URL must use HTTPS.");
}

export default defineConfig({
  define: {
    __SUPABASE_CONFIG__: JSON.stringify({
      url: supabaseUrl,
      key: supabaseKey,
      // Only the isolated browser-test build uses localhost. Published builds
      // always use the verified canonical origin, never workspace environment URLs.
      authOrigin: process.env.PWA_TEST === "1"
        ? "http://127.0.0.1:4173"
        : PRODUCTION_AUTH_ORIGIN,
    }),
  },
  base: basePath,
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: "prompt",
      injectRegister: false,
      manifestFilename: "manifest.json",
      includeAssets: ["icons/*.png", "icons/*.svg"],
      manifest: {
        id: basePath,
        name: "QazaqTrip",
        short_name: "QazaqTrip",
        description: "Путешествия по Казахстану: места, карта, маршруты и бюджет.",
        lang: "ru",
        start_url: basePath,
        scope: basePath,
        display: "standalone",
        background_color: "#faf8f4",
        theme_color: "#1e4839",
        orientation: "any",
        categories: ["travel", "navigation"],
        icons: [
          { src: "icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
          { src: "icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
          { src: "icons/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
        ],
      },
      workbox: {
        // Cache only the build's public, static shell. Never cache API responses,
        // Supabase sessions, OAuth responses, map tiles, or user-generated data.
        globPatterns: ["**/*.{js,css,html,svg,png,ico,woff2}"],
        globIgnores: ["**/*.map", "photos/**"],
        maximumFileSizeToCacheInBytes: 4 * 1024 * 1024,
        cleanupOutdatedCaches: true,
        clientsClaim: true,
        skipWaiting: false,
        navigateFallback: `${basePath}index.html`,
        navigateFallbackAllowlist: [
          new RegExp(`^${basePath.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?:$|\\?|(?:login|signup|forgot-password|destinations(?:/[^/?]+)?|map|ai|routes|favorites|budget)(?:\\?|$))`),
        ],
        navigateFallbackDenylist: [
          /\/(?:api|auth|callback|reset-password)(?:[/?]|$)/,
          /[?&](?:code|token|token_hash|access_token|refresh_token|error|error_description)=/i,
        ],
        // Public catalog photos are the only runtime cache. No cross-origin
        // requests are intercepted; Supabase/Google/OSM always use the network.
        runtimeCaching: [{
          urlPattern: ({ url, request }) => url.origin === self.location.origin
            && url.pathname.startsWith(new URL("photos/", self.location.href).pathname)
            && /\.(?:jpe?g|png|webp)$/i.test(url.pathname)
            && !url.search && !request.headers.has("authorization"),
          handler: "CacheFirst",
          options: {
            cacheName: "qazaqtrip-public-photos-v1",
            cacheableResponse: { statuses: [200] },
            expiration: { maxEntries: 40, maxAgeSeconds: 30 * 24 * 60 * 60, purgeOnQuotaError: true },
          },
        }],
      },
      // Never cache Vite/HMR source modules. Offline support is verified against
      // the production build; development keeps live editing and auth intact.
      devOptions: { enabled: false },
    }),
    runtimeErrorOverlay(),
    ...(process.env.NODE_ENV !== 'production' &&
    process.env.REPL_ID !== undefined
      ? [
          await import('@replit/vite-plugin-cartographer').then((m) =>
            m.cartographer({
              root: path.resolve(import.meta.dirname, '..'),
            }),
          ),
          await import('@replit/vite-plugin-dev-banner').then((m) =>
            m.devBanner(),
          ),
        ]
      : []),
  ],
  resolve: {
    alias: {
      '@': path.resolve(import.meta.dirname, 'src'),
      '@assets': path.resolve(
        import.meta.dirname,
        '..',
        '..',
        'attached_assets',
      ),
    },
    dedupe: ['react', 'react-dom'],
  },
  root: path.resolve(import.meta.dirname),
  build: {
    outDir: process.env.PWA_TEST === "1"
      ? path.resolve(import.meta.dirname, "../../generated-artifacts/qazaqtrip-pwa")
      : path.resolve(import.meta.dirname, 'dist/public'),
    emptyOutDir: true,
  },
  server: {
    port,
    strictPort: true,
    host: '0.0.0.0',
    allowedHosts: true,
    fs: {
      strict: true,
    },
  },
  preview: {
    port,
    host: '0.0.0.0',
    allowedHosts: true,
  },
});
