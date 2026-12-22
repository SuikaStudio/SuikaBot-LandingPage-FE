import type { Metadata } from 'next'
import { BotSummary } from '@/components/home/BotSummary'
import { Faq } from '@/components/home/Faq'
import { HowTo } from '@/components/home/HowTo'
import { faqItems, faqJsonLd } from '@/components/home/faq-data'
import { Showcase } from '@/components/home/Showcase'
import { Stats } from '@/components/home/Stats'
import { Testimonials } from '@/components/home/Testimonials'
import { TraktirLeaderboard } from '@/components/home/TraktirLeaderboard'
import { Hero } from '@/components/hero/Hero'
import { Deferred } from '@/components/ui/Deferred'
import { openGraphFor } from '@/lib/seo'
import { getSiteData } from '@/lib/site-data'

export const metadata: Metadata = {
  description:
    'SuikaBot, bot WhatsApp dari Suika Studio yang bikin harimu lebih seru. Chat kapan saja, sendirian atau bareng grup: bikin stiker, unduh video, dan lainnya.',
  alternates: { canonical: '/' },
  openGraph: openGraphFor('/'),
}

export default function Home() {
  const site = getSiteData()
  const jsonLd = JSON.stringify(faqJsonLd(faqItems)).replace(/</g, '\\u003c')
  return (
    <>
      <Hero />
      {/* Below the hero, each section hydrates only as it nears the screen; see Deferred. */}
      <Deferred>
        <Showcase />
      </Deferred>
      <Deferred>
        <HowTo />
      </Deferred>
      <Deferred>
        <Stats />
      </Deferred>
      <Deferred>
        <Testimonials items={site.testimonials} />
      </Deferred>
      <Deferred>
        <TraktirLeaderboard data={site.traktir} />
      </Deferred>
      <Deferred>
        <BotSummary />
      </Deferred>
      <Faq />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />
    </>
  )
}
