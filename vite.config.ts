import crypto from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import type {} from 'vite-react-ssg'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

function getResumeHash(): string {
  const resumePath = path.resolve(__dirname, 'public/Dhiraj_Rajput_Resume_2026.pdf')
  try {
    return crypto.createHash('sha256').update(fs.readFileSync(resumePath)).digest('hex').slice(0, 10)
  } catch {
    return '2026'
  }
}

// https://vite.dev/config/
export default defineConfig({
  base: '/',
  plugins: [react()],
  define: {
    __RESUME_HASH__: JSON.stringify(getResumeHash()),
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  build: {
    target: 'es2022',
    cssMinify: true,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/react')) {
            return 'react-vendor'
          }
        },
      },
    },
  },
  ssgOptions: {
    dirStyle: 'nested',
    concurrency: 1,
    onPageRendered(_route, renderedHTML) {
      const assetsDir = path.resolve(__dirname, 'dist/assets')
      if (!fs.existsSync(assetsDir)) return renderedHTML
      const preloadFonts = fs
        .readdirSync(assetsDir)
        .filter((f) => /^(outfit|inter)-latin-wght-normal-.*\.woff2$/.test(f))
        .map(
          (f) =>
            `<link rel="preload" as="font" type="font/woff2" href="/assets/${f}" crossorigin>`,
        )
        .join('')
      if (!preloadFonts) return renderedHTML
      return renderedHTML.replace('</head>', `${preloadFonts}</head>`)
    },
  },
})
