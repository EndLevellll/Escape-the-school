import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// base: './' keeps asset paths relative, so the built game also works on GitHub Pages.
export default defineConfig(({ mode }) => ({
  base: './',
  plugins: [react(), tailwindcss()],
  // Automatic tests: never reload the page while a test is playing.
  server: mode === 'e2e' ? { hmr: false, watch: null } : undefined,
}))
