import { defineConfig } from 'vitest/config'
import react, { reactCompilerPreset } from '@vitejs/plugin-react'
import babel from '@rolldown/plugin-babel'
import { VitePWA as pwa } from 'vite-plugin-pwa'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    babel({ presets: [reactCompilerPreset()] }),
    pwa({ registerType: 'autoUpdate' }),
  ],
  base: '/radical-search',
  server: {
    port: 3000,
  },
  test: {
    exclude: ['e2e', 'node_modules'],
  },
})
