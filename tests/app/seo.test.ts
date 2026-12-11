import { describe, expect, it } from 'vitest'
import robots, { robotsFor } from '@/app/robots'
import sitemap, { sitemapFor } from '@/app/sitemap'

describe('robotsFor', () => {
  it('disallows everything and has no sitemap on preview', () => {
    const r = robotsFor('preview', 'https://bot.suikastd.dev')
    expect(r.rules).toEqual({ userAgent: '*', disallow: '/' })
    expect(r.sitemap).toBeUndefined()
  })

  it('treats any non-production value as preview', () => {
    const r = robotsFor('' as unknown as 'preview', 'https://bot.suikastd.dev')
    expect(r.rules).toEqual({ userAgent: '*', disallow: '/' })
    expect(r.sitemap).toBeUndefined()
  })

  it('allows everything and points to the sitemap on production', () => {
    const r = robotsFor('production', 'https://bot.suikastd.dev/')
    expect(r.rules).toEqual({ userAgent: '*', allow: '/' })
    expect(r.sitemap).toBe('https://bot.suikastd.dev/sitemap.xml')
  })

  it('has a default export', () => {
    expect(typeof robots).toBe('function')
  })
})

describe('sitemapFor', () => {
  it('lists exactly the three pages with trailing slashes', () => {
    expect(sitemapFor('https://bot.suikastd.dev').map((e) => e.url)).toEqual([
      'https://bot.suikastd.dev/',
      'https://bot.suikastd.dev/commands/',
      'https://bot.suikastd.dev/status/',
    ])
  })

  it('strips a trailing slash from the site url', () => {
    expect(sitemapFor('https://bot.suikastd.dev/')[1].url).toBe('https://bot.suikastd.dev/commands/')
  })

  it('has a default export', () => {
    expect(typeof sitemap).toBe('function')
  })
})
