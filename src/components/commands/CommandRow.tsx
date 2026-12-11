'use client'

import { useEffect, useRef, useState } from 'react'
import { OpenChatButton } from '@/components/cta/OpenChatButton'
import type { Command } from '@/lib/api/types'

const scopeLabel = { private: 'Chat pribadi', group: 'Grup' } as const
const ghost =
  'inline-flex min-h-11 items-center justify-center rounded-full border border-line px-4 text-sm font-medium text-green-text hover:bg-surface-2'

function Detail({ c }: { c: Command }) {
  return (
    <div className="grid gap-5 text-sm md:grid-cols-2">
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
      {c.platforms.length > 0 ? (
        <section className="md:col-span-2">
          <h4 className="mb-2 font-medium">Platform yang didukung</h4>
          <ul className="flex flex-wrap gap-2">
            {c.platforms.map((p) => (
              <li key={p} data-testid="platform" className="rounded-lg border border-line bg-surface px-2 py-1">{p}</li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  )
}

// One command as two table rows: the summary row and its expandable detail row.
// On narrow screens the table scrolls sideways while the command column stays pinned on the left.
export function CommandRow({ c, categoryName }: { c: Command; categoryName: string }) {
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

  const td = 'px-4 py-3 align-top'
  return (
    <>
      <tr
        data-command={c.name}
        data-open={open}
        className={`group/row border-t border-line ${open ? 'bg-surface-2' : 'bg-surface hover:bg-surface-2'}`}
      >
        <th
          scope="row"
          className={`${td} sticky left-0 z-10 text-left font-normal ${open ? 'bg-surface-2' : 'bg-surface group-hover/row:bg-surface-2'} shadow-[1px_0_0_var(--color-line)] md:static md:w-auto md:shadow-none`}
        >
          <button
            type="button"
            aria-expanded={open}
            aria-controls={panelId}
            onClick={() => setOpen((v) => !v)}
            className="group flex min-h-11 w-full items-start gap-2 text-left"
          >
            <svg
              viewBox="0 0 16 16"
              aria-hidden="true"
              className={`mt-1.5 size-4 shrink-0 text-muted transition-transform duration-200 ${open ? 'rotate-90' : ''}`}
            >
              <path d="M6 3.5L10.5 8 6 12.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <span className="min-w-0">
              <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                <span className="whitespace-nowrap font-mono text-base font-medium group-hover:text-green-text">{c.name}</span>
                {c.is_new ? (
                  <span className="rounded-md border border-green-text px-1.5 py-0.5 text-[11px] font-medium text-green-text">baru</span>
                ) : null}
              </span>
              {c.aliases.length > 0 ? <span className="block whitespace-nowrap font-mono text-xs text-muted">alias {c.aliases.join(', ')}</span> : null}
              <span className="sr-only">{open ? ', tutup detail' : ', lihat detail'}</span>
            </span>
          </button>
        </th>
        <td className={`${td} min-w-56`}>
          {c.title ? <span className="block font-medium">{c.title}</span> : null}
          {c.description ? <span className="block text-sm text-muted">{c.description}</span> : null}
        </td>
        <td className={td}>
          <span className="inline-flex whitespace-nowrap rounded-full bg-surface-2 px-2.5 py-1 font-mono text-xs text-green-text">{categoryName}</span>
        </td>
        <td className={`${td} whitespace-nowrap text-sm text-muted`}>
          {c.scope.map((s) => (s === 'private' ? 'Pribadi' : 'Grup')).join(' · ')}
          <span className="sr-only"> ({c.scope.map((s) => scopeLabel[s]).join(', ')})</span>
        </td>
        <td className={`${td} w-px`}>
          <div className="flex flex-nowrap items-center justify-end gap-2 whitespace-nowrap">
            <button type="button" onClick={copy} aria-label={`Salin ${c.name}`} className={ghost}>
              {copied ? 'Tersalin' : 'Salin'}
            </button>
            <OpenChatButton text={c.name} label="Coba di WhatsApp" location="commands" event="command_try_click" />
            <span role="status" className="sr-only">{copied ? `${c.name} tersalin` : ''}</span>
          </div>
        </td>
      </tr>
      <tr id={panelId} hidden={!open} data-detail-for={c.name}>
        <td colSpan={5} className="border-t border-dashed border-line bg-surface-2/60 p-0">
          {/* Pinned to the visible width on phones so the detail reads without scrolling sideways. */}
          <div className="sticky left-0 w-[calc(100vw-2rem)] px-4 py-5 sm:w-[calc(100vw-3rem)] md:static md:w-auto md:pl-10">
          <Detail c={c} />
          {c.scope.length > 0 ? (
            <p className="mt-4 text-sm text-muted">Bisa dipakai di: {c.scope.map((s) => scopeLabel[s]).join(', ')}</p>
          ) : null}
          </div>
        </td>
      </tr>
    </>
  )
}
