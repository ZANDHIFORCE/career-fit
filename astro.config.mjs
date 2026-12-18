import { defineConfig } from 'astro/config'
export default defineConfig({
  site: 'https://zandhiforce.github.io',
  base: '/career-fit/',
  trailingSlash: 'always',
  output: 'static',
  devToolbar: {enabled:false},
  vite:{build:{sourcemap:false}}
})

