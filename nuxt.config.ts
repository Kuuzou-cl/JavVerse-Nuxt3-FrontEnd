import { randomBytes } from 'node:crypto'
import { fileURLToPath } from 'node:url'

export default defineNuxtConfig({
  compatibilityDate: '2026-12-13',
  devServer: {
    port: 3002 // not Jav4Free's 3000, to run both
  },
  app: {
    head: {
      title: 'JavVerse | Japanese Adult Videos for Free | Streaming Service',
      charset: 'utf-8',
      viewport: 'width=device-width, initial-scale=1',
      htmlAttrs: { lang: 'en' },
      meta: [
        { name: 'theme-color', content: '#121016' },
        // Adult site, for search engines and parental controls (RTA label, rtalabel.org).
        { name: 'rating', content: 'adult' },
        { key: 'rta', name: 'rating', content: 'RTA-5042-1996-1400-1577-RTA' },
        // Proves to ExoClick that the domain is ours.
        { name: '6a97888e-site-verification', content: '0447f0e77739fcf02096ed24495cca70' }
      ],
      link: [{ rel: 'icon', type: 'image/x-icon', href: '/favicon.ico' }]
    },
  },
  runtimeConfig: {
    // Where the server reaches the API (NUXT_API_INTERNAL_URL). Never sent to the browser.
    apiInternalUrl: 'http://127.0.0.1:8080',
    // Statistics of visits (server/routes/visit.post.ts): where the server reaches Umami, and the
    // id that scripts/stats-setup.sh gives this site there.
    statsUrl: 'http://127.0.0.1:3003',
    statsWebsiteId: 'ab17c6aa-6c60-4bde-a722-8f8c47a4b4cd',
    // Signs the links of server/routes/spot. New in each build, the same for every process of it.
    spotSecret: randomBytes(32).toString('hex'),
    public: {
      // Same-origin path handled by server/routes/api/[...path].ts.
      apiBase: '/api',
      // Address of the site in canonical links and the sitemap.
      siteUrl: 'https://javverse.watch',
      // Shown in the contact, content removal and privacy pages (NUXT_PUBLIC_CONTACT_EMAIL).
      contactEmail: 'contact@javverse.watch',
      // NUXT_PUBLIC_PLACEHOLDER_MEDIA=true swaps every image and video for synthetic,
      // non-explicit placeholders (development and testing only).
      placeholderMedia: false
    }
  },
  // Inter is self-hosted (no requests to Google Fonts); the variable font covers every weight.
  css: ['@fontsource-variable/inter', '~/assets/scss/main.scss'],
  modules: [
    '@nuxtjs/device',
    // /design-system: component catalogue with synthetic data, registered in development only.
    (_options, nuxt) => {
      if (!nuxt.options.dev) return
      nuxt.hook('pages:extend', (pages) => {
        pages.push({ name: 'design-system', path: '/design-system', file: fileURLToPath(new URL('./dev/design-system.vue', import.meta.url)) })
      })
    }
  ],
  vite: {
    css: {
      preprocessorOptions: {
        scss: {
          // Bootstrap 5.3 todavía usa @import y funciones globales de Sass:
          // silenciamos los avisos de deprecación de dependencias para mantener el log limpio.
          quietDeps: true,
          silenceDeprecations: ['import', 'global-builtin', 'color-functions', 'if-function']
        }
      }
    }
  }
})
