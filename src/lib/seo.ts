import type { Metadata } from 'next'

const baseOpenGraph = { type: 'website', siteName: 'SuikaBot', locale: 'id_ID' } as const

// A page's openGraph replaces the layout's whole object instead of merging with it, so every page builds on this base.
// The path resolves against metadataBase into og:url; the og:image comes from each route's opengraph-image file.
export function openGraphFor(pathname?: string): NonNullable<Metadata['openGraph']> {
  return pathname ? { ...baseOpenGraph, url: pathname } : { ...baseOpenGraph }
}
