import { links } from '@/lib/links'
import { SectionShell } from './SectionShell'
import { faqItems, PRIVACY_PHRASE } from './faq-data'

function Answer({ text }: { text: string }) {
  const at = text.indexOf(PRIVACY_PHRASE)
  if (at === -1) return <>{text}</>
  return (
    <>
      {text.slice(0, at)}
      <a
        href={links.privacy}
        target="_blank"
        rel="noopener noreferrer"
        className="font-medium text-green-text underline underline-offset-2"
      >
        {PRIVACY_PHRASE}
      </a>
      {text.slice(at + PRIVACY_PHRASE.length)}
    </>
  )
}

export function Faq() {
  return (
    <SectionShell id="faq" label="FAQ" title="Pertanyaan yang sering muncul" className="py-14 md:py-20" center>
      <div className="mx-auto max-w-3xl divide-y divide-line border-y border-line">
        {faqItems.map((item) => (
          <details key={item.q} className="group">
            <summary className="flex min-h-11 items-center justify-between gap-4 py-3 text-lg font-medium marker:content-none">
              <span>{item.q}</span>
              <span aria-hidden="true" className="font-mono text-green-text group-open:hidden">+</span>
              <span aria-hidden="true" className="hidden font-mono text-green-text group-open:inline">-</span>
            </summary>
            <p className="pb-4 text-muted">
              <Answer text={item.a} />
            </p>
          </details>
        ))}
      </div>
    </SectionShell>
  )
}
