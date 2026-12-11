import type { Metadata } from 'next'
import { BotSummary } from '@/components/home/BotSummary'
import { Faq } from '@/components/home/Faq'
import { faqItems, faqJsonLd } from '@/components/home/faq-data'
import { FeaturedCommands } from '@/components/home/FeaturedCommands'
import { Stats } from '@/components/home/Stats'
import { Testimonials } from '@/components/home/Testimonials'
import { TraktirLeaderboard } from '@/components/home/TraktirLeaderboard'
import { Hero } from '@/components/hero/Hero'
import { getSnapshot } from '@/lib/commands-snapshot'

export const metadata: Metadata = {
  description: 'SuikaBot, bot WhatsApp dari Suika Studio untuk chat pribadi dan grup: buat stiker, unduh video, dan lainnya.',
  alternates: { canonical: '/' },
}

export default function Home() {
  const commands = getSnapshot()
  const jsonLd = JSON.stringify(faqJsonLd(faqItems)).replace(/</g, '\\u003c')
  return (
    <>
      <Hero />
      <Stats />
      <FeaturedCommands data={commands} />
      <Testimonials />
      <TraktirLeaderboard />
      <BotSummary />
      <Faq />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />
    </>
  )
}
