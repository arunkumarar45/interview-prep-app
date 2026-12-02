import { defineConfig } from 'vite'
import fs from 'fs'
import path from 'path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { SEO_ROUTES, SITE_ORIGIN } from './src/lib/seoRoutes'

function figmaAssetResolver() {
  return {
    name: 'figma-asset-resolver',
    resolveId(id: string) {
      if (id.startsWith('figma:asset/')) {
        const filename = id.replace('figma:asset/', '')
        return path.resolve(__dirname, 'src/assets', filename)
      }
    },
  }
}

function escapeHtml(input: string): string {
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

/**
 * Generates dedicated per-route HTML files in dist/ for public SEO landing pages
 * so search engines and social unfurlers receive unique <title>, <meta name="description">,
 * self-referencing <link rel="canonical">, OpenGraph tags, JSON-LD BreadcrumbList,
 * and semantic initial content before client React hydration.
 */
function seoStaticRoutesPlugin() {
  return {
    name: 'seo-static-routes',
    closeBundle() {
      const distDir = path.resolve(__dirname, 'dist')
      const baseHtmlPath = path.join(distDir, 'index.html')
      if (!fs.existsSync(baseHtmlPath)) return

      const baseHtml = fs.readFileSync(baseHtmlPath, 'utf-8')
      const navLinks = SEO_ROUTES.map(
        (r) => `<a href="${r.path}">${escapeHtml(r.eyebrow)}</a>`
      ).join(' | ')

      for (const route of SEO_ROUTES) {
        if (route.path === '/') continue

        const slug = route.path.replace(/^\//, '')
        const canonicalUrl = `${SITE_ORIGIN}${route.path}`
        const titleEsc = escapeHtml(route.title)
        const descEsc = escapeHtml(route.description)

        const routeJsonLd = JSON.stringify({
          '@context': 'https://schema.org',
          '@type': 'WebPage',
          url: canonicalUrl,
          name: route.title,
          description: route.description,
          isPartOf: { '@id': `${SITE_ORIGIN}/#website` },
          breadcrumb: {
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_ORIGIN}/` },
              { '@type': 'ListItem', position: 2, name: route.eyebrow, item: canonicalUrl },
            ],
          },
        })

        const preRenderedBody =
          `<div id="root">` +
          `<main style="max-width:56rem;margin:0 auto;padding:3.5rem 1.5rem;font-family:Inter,sans-serif;color:#24231F;">` +
          `<p style="font-size:12px;text-transform:uppercase;letter-spacing:0.08em;color:#D96B42;font-weight:600;">${escapeHtml(route.eyebrow)}</p>` +
          `<h1 style="font-size:2.25rem;font-weight:800;margin:0.5rem 0 1rem;">${escapeHtml(route.h1)}</h1>` +
          `<p style="font-size:1rem;color:#66635B;line-height:1.6;">${escapeHtml(route.intro)}</p>` +
          `<nav style="margin-top:2rem;font-size:0.875rem;">${navLinks}</nav>` +
          `</main></div>`

        let pageHtml = baseHtml
          .replace(/<title>[\s\S]*?<\/title>/i, `<title>${titleEsc}</title>`)
          .replace(
            /<meta\s+name="description"\s+content="[\s\S]*?"\s*\/>/i,
            `<meta name="description" content="${descEsc}" />`
          )
          .replace(
            /<link\s+rel="canonical"\s+href="[^"]*"\s*\/>/i,
            `<link rel="canonical" href="${canonicalUrl}" />`
          )
          .replace(
            /<meta\s+property="og:url"\s+content="[^"]*"\s*\/>/i,
            `<meta property="og:url" content="${canonicalUrl}" />`
          )
          .replace(
            /<meta\s+property="og:title"\s+content="[^"]*"\s*\/>/i,
            `<meta property="og:title" content="${titleEsc}" />`
          )
          .replace(
            /<meta\s+property="og:description"\s+content="[\s\S]*?"\s*\/>/i,
            `<meta property="og:description" content="${descEsc}" />`
          )
          .replace(
            /<meta\s+name="twitter:url"\s+content="[^"]*"\s*\/>/i,
            `<meta name="twitter:url" content="${canonicalUrl}" />`
          )
          .replace(
            /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/>/i,
            `<meta name="twitter:title" content="${titleEsc}" />`
          )
          .replace(
            /<meta\s+name="twitter:description"\s+content="[\s\S]*?"\s*\/>/i,
            `<meta name="twitter:description" content="${descEsc}" />`
          )
          .replace(
            '</head>',
            `    <script type="application/ld+json">${routeJsonLd}</script>\n  </head>`
          )
          .replace('<div id="root"></div>', preRenderedBody)

        fs.writeFileSync(path.join(distDir, `${slug}.html`), pageHtml, 'utf-8')
      }
    },
  }
}

export default defineConfig({
  plugins: [
    figmaAssetResolver(),
    react(),
    tailwindcss(),
    seoStaticRoutesPlugin(),
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },

  assetsInclude: ['**/*.svg', '**/*.csv'],

  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          supabase: ['@supabase/supabase-js'],
          charts: ['recharts'],
          icons: ['lucide-react'],
        },
      },
    },
    chunkSizeWarningLimit: 600,
  },

  // In dev, proxy /api/* to the Express server
  server: {
    proxy: {
      '/api': {
        target: 'http://localhost:3001',
        changeOrigin: true,
      },
    },
  },
})
