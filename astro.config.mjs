import { defineConfig } from 'astro/config'

export default defineConfig({
  site: 'https://crewlegit.com',
  trailingSlash: 'always',
  build: { inlineStylesheets: 'never' },
})
