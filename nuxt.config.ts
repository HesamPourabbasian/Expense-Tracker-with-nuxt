import { createResolver } from 'nuxt/kit'

const { resolve } = createResolver(import.meta.url)

export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: false },
  modules: [
    '@nuxtjs/tailwindcss',
    '@nuxtjs/google-fonts',
    '@nuxt/icon',
    '@vueuse/nuxt',
    '@pinia/nuxt'
  ],
  icon: {
    serverBundle: 'local',
    customCollections: [
      {
        prefix: 'bank',
        dir: resolve('./app/assets/icons/banks')
      }
    ],
    clientBundle: {
      scan: true,
      includeCustomCollections: true,
      sizeLimitKb: 0,
      icons: [
        'lucide:landmark',
        'lucide:credit-card',
        'lucide:wallet',
        'lucide:wallet-cards',
        'lucide:piggy-bank',
        'lucide:vault',
        'lucide:coins',
        'lucide:hand-coins',
        'lucide:building-2',
        'lucide:briefcase',
        'lucide:badge-dollar-sign',
        'lucide:trending-up',
        'lucide:trending-down',
        'lucide:gem',
        'lucide:shield-check',
        'lucide:receipt',
        'lucide:gift',
        'lucide:sun',
        'lucide:moon',
        'lucide:palette',
        'lucide:monitor',
        'lucide:laptop',
        'lucide:plus',
        'lucide:x',
        'lucide:search',
        'lucide:pencil',
        'lucide:trash-2',
        'lucide:arrow-right',
        'lucide:arrow-left',
        'lucide:arrow-left-right',
        'lucide:arrow-down-left',
        'lucide:arrow-up-right',
        'lucide:arrow-up-left',
        'lucide:arrow-down-up',
        'lucide:calendar',
        'lucide:chevron-right',
        'lucide:chevron-left',
        'lucide:check',
        'lucide:check-circle-2',
        'lucide:check-square-2',
        'lucide:alert-circle',
        'lucide:alert-triangle',
        'lucide:info',
        'lucide:log-out',
        'lucide:layout-dashboard',
        'lucide:activity',
        'lucide:layers-3',
        'lucide:chart-no-axes-combined',
        'lucide:refresh-cw',
        'lucide:quote',
        'lucide:align-left',
        'lucide:rotate-ccw',
        'lucide:calendar-days',
        'lucide:sparkles',
        'lucide:flame',
        'lucide:tag',
        'lucide:filter',
        'lucide:clock',
        'lucide:check-check',
        'lucide:forward',
        'lucide:shopping-cart',
        'lucide:party-popper',
        'lucide:trophy',
        'lucide:calendar-check-2',
        'bx:bxs-star',
        'bx:bx-star',
        'lucide:loader-2',
        'line-md:loading-twotone-loop',
        'tabler:currency-bitcoin',
        'tabler:currency-ethereum',
        'tabler:currency-solana',
        'tabler:currency-dogecoin',
        'tabler:coin',
        'tabler:currency-dollar',
        'tabler:currency-euro',
        'tabler:currency-lira',
        'tabler:currency-tether',
        'mdi:currency-usd',
        'mdi:litecoin'
      ]
    }
  },
  nitro: {
    compressPublicAssets: true
  },
  css: ['~/assets/css/main.css'],
  tailwindcss: {
    config: {
      darkMode: 'class',
      content: [],
      theme: {
        extend: {
          fontFamily: {
            sans: ['Vazirmatn', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
            mono: ['Vazirmatn', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'Monaco', 'Consolas', 'monospace']
          },
          colors: {
            primary: {
              50: 'rgb(var(--primary-50) / <alpha-value>)',
              100: 'rgb(var(--primary-100) / <alpha-value>)',
              200: 'rgb(var(--primary-200) / <alpha-value>)',
              300: 'rgb(var(--primary-300) / <alpha-value>)',
              400: 'rgb(var(--primary-400) / <alpha-value>)',
              500: 'rgb(var(--primary-500) / <alpha-value>)',
              600: 'rgb(var(--primary-600) / <alpha-value>)',
              700: 'rgb(var(--primary-700) / <alpha-value>)',
              800: 'rgb(var(--primary-800) / <alpha-value>)',
              900: 'rgb(var(--primary-900) / <alpha-value>)',
              950: 'rgb(var(--primary-950) / <alpha-value>)'
            }
          },
          boxShadow: {
            'subtle': '0 1px 2px 0 rgba(0, 0, 0, 0.04)',
            'card': '0 2px 8px -2px rgba(15, 23, 42, 0.06), 0 1px 4px -1px rgba(15, 23, 42, 0.04)',
            'card-hover': '0 10px 25px -5px rgba(15, 23, 42, 0.08), 0 8px 10px -6px rgba(15, 23, 42, 0.04)',
            'glow': '0 0 20px -5px rgba(16, 185, 129, 0.25)'
          }
        }
      }
    }
  },
  googleFonts: {
    families: {
      'Vazirmatn': [400, 500, 600, 700, 800]
    },
    display: 'swap',
    download: true,
    prefetch: false,
    preconnect: false
  },
  app: {
    pageTransition: { name: 'page-fade', mode: 'out-in' },
    head: {
      htmlAttrs: { dir: 'rtl', lang: 'fa' },
      title: 'خرج‌یار | مدیریت مالی شخصی',
      link: [
        { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' },
        { rel: 'shortcut icon', href: '/favicon.ico' }
      ],
      meta: [{ name: 'theme-color', content: '#2563eb' }],
      script: [
        {
          innerHTML: `(function(){try{var stored=localStorage.getItem('expense_tracker_theme');var isDark=false;if(stored==='dark'){isDark=true;}else if(stored==='light'){isDark=false;}else{isDark=window.matchMedia('(prefers-color-scheme: dark)').matches;}if(isDark){document.documentElement.classList.add('dark');document.documentElement.style.colorScheme='dark';}else{document.documentElement.classList.remove('dark');document.documentElement.style.colorScheme='light';}var accent=localStorage.getItem('expense_tracker_accent')||'sapphire';document.documentElement.setAttribute('data-accent',accent);}catch(e){}})();`,
          type: 'text/javascript'
        }
      ]
    }
  },
  runtimeConfig: {
    sessionSecret: process.env.NUXT_SESSION_SECRET || 'default-secret'
  }
})
