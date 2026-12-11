import { readFileSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import robots, { robotsFor } from '@/app/robots'
import sitemap, { sitemapFor } from '@/app/sitemap'
import { metadata as homeMetadata } from '@/app/page'
import { metadata as commandsMetadata } from '@/app/commands/page'
import { metadata as statusMetadata } from '@/app/status/page'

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

describe('public/_headers', () => {
  const lines = readFileSync(path.join(process.cwd(), 'public', '_headers'), 'utf8').split(/\r?\n/)

  it.each(['/opengraph-image', '/commands/opengraph-image', '/status/opengraph-image'])(
    'serves %s as image/png',
    (route) => {
      const i = lines.indexOf(route)
      expect(i).toBeGreaterThanOrEqual(0)
      const block: string[] = []
      for (let j = i + 1; j < lines.length && lines[j].startsWith('  '); j++) block.push(lines[j].trim())
      expect(block).toContain('Content-Type: image/png')
    },
  )
})

describe('home metadata', () => {
  it('has a description and a canonical of /', () => {
    expect(homeMetadata.description).toMatch(/SuikaBot/)
    expect(homeMetadata.alternates?.canonical).toBe('/')
  })
})

describe('og:url', () => {
  it.each([
    ['home', homeMetadata, '/'],
    ['commands', commandsMetadata, '/commands/'],
    ['status', statusMetadata, '/status/'],
  ])('%s sets og:url to its canonical path and keeps the shared Open Graph fields', (_, meta, path) => {
    expect(meta.openGraph).toMatchObject({ url: path, siteName: 'SuikaBot', locale: 'id_ID', type: 'website' })
    expect(meta.alternates?.canonical).toBe(path)
  })
})
