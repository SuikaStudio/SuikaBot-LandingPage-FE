import type { MetadataRoute } from 'next'
import { config } from '@/lib/config'

export const dynamic = 'force-static'

export function robotsFor(siteEnv: string, siteUrl: string): MetadataRoute.Robots {
  if (siteEnv !== 'production') {
    return { rules: { userAgent: '*', disallow: '/' } }
  }
  return {
    rules: { userAgent: '*', allow: '/' },
    sitemap: `${siteUrl.replace(/\/+$/, '')}/sitemap.xml`,
  }
}

export default function robots(): MetadataRoute.Robots {
  return robotsFor(config.siteEnv, config.siteUrl)
}
