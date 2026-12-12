import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

const dir = path.dirname(fileURLToPath(import.meta.url))

// Set base to your GitHub Pages path: https://<user>.github.io/<repo>/
export default defineConfig({
  plugins: [vue()],
  base: process.env.GITHUB_PAGES_BASE || '/Brute-Force-Dashboard/',
  resolve: {
    alias: { '@': path.resolve(dir, 'src') },
  },
})