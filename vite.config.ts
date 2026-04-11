import { defineConfig } from 'vitest/config'
import react, { reactCompilerPreset } from '@vitejs/plugin-react'
import babel from '@rolldown/plugin-babel'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), babel({ presets: [reactCompilerPreset()] })],
  base: process.env.GITHUB_PAGES ? '/radical-search' : '/',
  server: {
    port: 3000,
  },
  test: {
    exclude: ['e2e', 'node_modules'],
  },
})
