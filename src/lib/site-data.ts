import snapshot from '@/data/site-data.snapshot.json'
import mockTestimonials from '@/mocks/testimonials.json'
import mockTraktir from '@/mocks/traktir.json'
import { parseSiteData, parseTestimonials, parseTraktir } from './api/parse'
import type { SiteData } from './api/types'

export function getSiteData(): SiteData {
  const data = parseSiteData(snapshot)
  // Literal condition, same as client.ts: dev and staging show mocks until a snapshot is published.
  if (data.published_at === null && (process.env.NODE_ENV === 'development' || process.env.NEXT_PUBLIC_SITE_ENV !== 'production')) {
    return { ...data, testimonials: parseTestimonials(mockTestimonials), traktir: parseTraktir(mockTraktir) }
  }
  return data
}
