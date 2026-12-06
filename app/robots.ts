import type { MetadataRoute } from 'next'

/** Reglas para robots de buscadores. Se genera en /robots.txt */
export default function robots(): MetadataRoute.Robots {
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://urvicod-web.vercel.app'
  return {
    rules: { userAgent: '*', allow: '/', disallow: ['/licencias', '/api/'] },
    sitemap: `${base}/sitemap.xml`,
  }
}
