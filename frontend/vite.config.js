import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  // This repository is a GitHub Pages project site, not a user root site.
  base: '/Skill-Gap-Analysis-Smart-Resume-Builder/',
  plugins: [react()],
  server: {
    proxy: {
      '/api': 'http://127.0.0.1:8080',
    },
  },
})
