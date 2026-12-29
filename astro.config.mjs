import { defineConfig } from 'astro/config'

export default defineConfig({
  site: 'https://legitcrews.com',
  trailingSlash: 'always',
  build: { inlineStylesheets: 'never' },
})
