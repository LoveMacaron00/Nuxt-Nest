export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },

  modules: [
    '@pinia/nuxt',
    'vuetify-nuxt-module'
  ],

  vuetify: {
    moduleOptions: {
      ssrClientHints: {
        reloadOnFirstRequest: false,
      },
    },

    vuetifyOptions: {
      theme: {
        defaultTheme: 'light',
        themes: {
          light: {
            dark: false,
            colors: {
              primary: '#5E35B1',
              secondary: '#9575CD',
              success: '#7E57C2',
              error: '#D32F2F',
              info: '#1976D2',
              warning: '#F57C00',
            },
          },
          dark: {
            dark: true,
            colors: {
              primary: '#B39DDB',
              background: '#1A1A2E',
              surface: '#16213E',
              'surface-bright': '#1F4068',
              'surface-light': '#E8EAF6',
              'surface-variant': '#0F3460',
              'on-surface-variant': '#C5CAE9',
              secondary: '#9575CD',
              'secondary-darken-1': '#7E57C2',
              error: '#EF9A9A',
              info: '#90CAF9',
              success: '#CE93D8',
              warning: '#FFCC80',
            },
          },
        },
      },
    },
  },

  vite: {
    ssr: {
      noExternal: ['vuetify'],
    },
  },

  future: {
    compatibilityVersion: 4,
  },
})
