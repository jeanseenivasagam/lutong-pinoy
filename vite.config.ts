import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: [
        'assets/lola-mascot.png',
        'assets/icon-192.png',
        'assets/icon-512.png',
        'assets/kusina_timer_chime.ogg',
        'data/recipes.json'
      ],
      manifest: {
        name: 'Lutong Pinoy — Demo',
        short_name: 'Lutong Pinoy',
        description:
          'Interactive web demo of Lutong Pinoy: 110 offline Filipino recipes, flexible meal planner, Palengke grocery list, and step-by-step cooking mode.',
        theme_color: '#C84B16',
        background_color: '#FFFBF6',
        display: 'standalone',
        start_url: '/app',
        scope: '/',
        icons: [
          {
            src: '/assets/icon-192.png',
            sizes: '192x192',
            type: 'image/png',
            purpose: 'any'
          },
          {
            src: '/assets/icon-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any maskable'
          }
        ]
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,ico,svg,woff2,ogg}'],
        maximumFileSizeToCacheInBytes: 5 * 1024 * 1024,
        runtimeCaching: [
          {
            urlPattern: /\/data\/recipes\.json$/,
            handler: 'StaleWhileRevalidate',
            options: {
              cacheName: 'lp-recipe-catalog'
            }
          },
          {
            urlPattern: /\/images\/dishes\/.*\.webp$/,
            handler: 'CacheFirst',
            options: {
              cacheName: 'lp-dish-images',
              expiration: {
                maxEntries: 140,
                maxAgeSeconds: 60 * 60 * 24 * 30
              }
            }
          }
        ]
      }
    })
  ],
  server: {
    port: 5173
  }
});
