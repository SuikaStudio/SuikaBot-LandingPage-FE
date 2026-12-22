import localFont from 'next/font/local'

// Geist trimmed to Latin and weights 400 to 700 by scripts/subset-fonts.py (OFL, see fonts/OFL.txt).
// Names and fallbacks match the geist package, so the CSS variables stay the same.

export const GeistSans = localFont({
  src: './fonts/Geist-Latin.woff2',
  variable: '--font-geist-sans',
  weight: '400 700',
})

// Mono labels sit above the fold too. Trimmed, both files together are smaller than one stock file, so preloading
// both measured better on slow phones than holding Mono back.
export const GeistMono = localFont({
  src: './fonts/GeistMono-Latin.woff2',
  variable: '--font-geist-mono',
  weight: '400 700',
  adjustFontFallback: false,
  fallback: [
    'ui-monospace',
    'SFMono-Regular',
    'Roboto Mono',
    'Menlo',
    'Monaco',
    'Liberation Mono',
    'DejaVu Sans Mono',
    'Courier New',
    'monospace',
  ],
})
