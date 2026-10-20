import type { MetadataRoute } from 'next'

/** Mapa del sitio para buscadores (SEO). Se genera en /sitemap.xml */
export default function sitemap(): MetadataRoute.Sitemap {
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000'
  return [
    { url: `${base}/`, changeFrequency: 'monthly', priority: 1 },
    { url: `${base}/privacidad`, changeFrequency: 'yearly', priority: 0.3 },
  ]
}
