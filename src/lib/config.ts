const clean = (v: string | undefined): string | null => {
  const t = v?.trim()
  return t ? t : null
}

// Getters read process.env on every access so tests can switch env with vi.stubEnv.
// Each NEXT_PUBLIC_* access stays a literal so Next can inline it at build time.
export const config = {
  get siteUrl(): string {
    return (clean(process.env.NEXT_PUBLIC_SITE_URL) ?? 'http://localhost:3000').replace(/\/+$/, '')
  },
  get apiUrl(): string | null {
    const v = clean(process.env.NEXT_PUBLIC_API_URL)
    return v ? v.replace(/\/+$/, '') : null
  },
  get siteEnv(): 'production' | 'preview' {
    return process.env.NEXT_PUBLIC_SITE_ENV === 'production' ? 'production' : 'preview'
  },
  get cfBeacon(): string | null {
    return clean(process.env.NEXT_PUBLIC_CF_BEACON_TOKEN)
  },
  get clarityId(): string | null {
    return clean(process.env.NEXT_PUBLIC_CLARITY_ID)
  },
  get isDev(): boolean {
    return process.env.NODE_ENV === 'development'
  },
}
