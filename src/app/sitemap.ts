import type { MetadataRoute } from 'next'
import { config } from '@/lib/config'

export const dynamic = 'force-static'

const paths = ['/', '/commands/', '/status/']

export function sitemapFor(siteUrl: string): MetadataRoute.Sitemap {
  const base = siteUrl.replace(/\/+$/, '')
  return paths.map((path) => ({ url: `${base}${path}` }))
}

export default function sitemap(): MetadataRoute.Sitemap {
  return sitemapFor(config.siteUrl)
}
