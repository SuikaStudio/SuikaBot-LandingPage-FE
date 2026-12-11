'use client'

import { useEffect, useRef, useState } from 'react'
import { OpenChatButton } from '@/components/cta/OpenChatButton'
import type { Command } from '@/lib/api/types'

const scopeLabel = { private: 'Chat pribadi', group: 'Grup' } as const
const ghost =
  'inline-flex min-h-11 items-center justify-center rounded-full border border-line px-4 text-sm font-medium text-green-text hover:bg-surface-2'

export function CommandCard({ c, highlight }: { c: Command; highlight: boolean }) {
  const [open, setOpen] = useState(false)
  const [copied, setCopied] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const panelId = `cmd-${c.name.replace(/[^a-z0-9]+/gi, '-')}`

  useEffect(() => () => { if (timer.current) clearTimeout(timer.current) }, [])

  async function copy() {
    try {
      await navigator.clipboard.writeText(c.name)
    } catch {
      return
    }
    setCopied(true)
    if (timer.current) clearTimeout(timer.current)
    timer.current = setTimeout(() => setCopied(false), 2000)
  }

  return (
    <li data-command={c.name} className={`rounded-2xl border border-line p-4 sm:p-5 ${highlight ? 'bg-surface-2' : 'bg-surface'}`}>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((v) => !v)}
        className="flex min-h-11 w-full flex-col items-start gap-1 text-left"
      >
        <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <span className="break-all font-mono text-lg font-medium">{c.name}</span>
          {c.is_new ? (
            <span className="rounded-md border border-green-text px-2 py-0.5 text-xs font-medium text-green-text">baru</span>
          ) : null}
          {c.aliases.length > 0 ? (
            <span className="font-mono text-sm text-muted">alias {c.aliases.join(', ')}</span>
          ) : null}
        </span>
        {c.title ? <span className="font-medium">{c.title}</span> : null}
        {c.description ? <span className="text-muted">{c.description}</span> : null}
        <span className="text-sm text-green-text">{open ? 'Tutup detail' : 'Lihat detail'}</span>
      </button>

      <div id={panelId} hidden={!open} className="mt-3 space-y-4 border-t border-line pt-4 text-sm">
        {c.modes.length > 0 ? (
          <section>
            <h4 className="mb-2 font-medium">Cara pakai</h4>
            <ul className="space-y-2">
              {c.modes.map((m) => (
                <li key={m.title + m.usage}>
                  <p className="font-medium">{m.title}</p>
                  <p className="break-words font-mono text-muted">{m.usage}</p>
                  <p className="text-muted">{m.how}</p>
                </li>
              ))}
            </ul>
          </section>
        ) : null}
        {c.examples.length > 0 ? (
          <section>
            <h4 className="mb-2 font-medium">Contoh</h4>
            <ul className="space-y-1">
              {c.examples.map((e) => (
                <li key={e} className="break-words font-mono text-muted">{e}</li>
              ))}
            </ul>
          </section>
        ) : null}
        {c.options.length > 0 ? (
          <section>
            <h4 className="mb-2 font-medium">Opsi</h4>
            <ul className="space-y-1">
              {c.options.map((o) => (
                <li key={o.flag}>
                  <span className="font-mono">{o.flag}</span>
                  {o.description ? <span className="text-muted">{`: ${o.description}`}</span> : null}
                </li>
              ))}
            </ul>
          </section>
        ) : null}
        {c.platforms.length > 0 ? (
          <section>
            <h4 className="mb-2 font-medium">Platform yang didukung</h4>
            <ul className="flex flex-wrap gap-2">
              {c.platforms.map((p) => (
                <li key={p} data-testid="platform" className="rounded-lg border border-line px-2 py-1">{p}</li>
              ))}
            </ul>
          </section>
        ) : null}
        {c.limits.length > 0 ? (
          <section>
            <h4 className="mb-2 font-medium">Batasan</h4>
            <ul className="list-disc space-y-1 pl-5 text-muted">
              {c.limits.map((l) => (
                <li key={l}>{l}</li>
              ))}
            </ul>
          </section>
        ) : null}
        {c.scope.length > 0 ? (
          <p className="text-muted">Bisa dipakai di: {c.scope.map((s) => scopeLabel[s]).join(', ')}</p>
        ) : null}
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <button type="button" onClick={copy} aria-label={`Salin ${c.name}`} className={ghost}>
          {copied ? 'Tersalin' : 'Salin'}
        </button>
        <OpenChatButton text={c.name} label="Coba di WhatsApp" location="commands" event="command_try_click" />
        <span role="status" className="sr-only">{copied ? `${c.name} tersalin` : ''}</span>
      </div>
    </li>
  )
}
