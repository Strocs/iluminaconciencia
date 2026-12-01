import { useId, useRef, useState } from 'react'
import { Button } from '@/_components/Button'
import { cn } from '@/_utils/cn'
import { downloadMeasurementCsv, openMeasurementPrintView } from '../_utils/measurement-export'
import type { MeasurementRow } from '../_utils/measurement-row'

export function MeasurementExport({ rows }: { rows: readonly MeasurementRow[] }) {
  const id = useId()
  const trigger = useRef<HTMLButtonElement>(null)
  const menu = useRef<HTMLDivElement>(null)
  const [open, setOpen] = useState(false)
  const [message, setMessage] = useState('')

  function closeMenu() {
    menu.current?.hidePopover()
    trigger.current?.focus({ preventScroll: true })
  }

  return (
    <>
      <Button
        as="btn"
        size="sm"
        variant="subtle"
        ref={trigger}
        popoverTarget={id}
        aria-controls={id}
        aria-expanded={open}
        disabled={rows.length === 0}
        className="min-h-9 min-w-36 justify-between px-3 text-primary/80 lg:w-full lg:min-w-0"
      >
        Exportar
        <svg aria-hidden="true" viewBox="0 0 16 16" className="size-4 shrink-0" fill="none" stroke="currentColor">
          <path d="m4 6 4 4 4-4" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.75" />
        </svg>
      </Button>
      <div
        id={id}
        ref={menu}
        popover="auto"
        className="absolute inset-auto m-0 rounded-md border border-foreground/35 bg-background p-1.5 text-foreground"
        onBeforeToggle={(event) => {
          if (event.newState !== 'open' || !trigger.current) return
          const { right, bottom } = trigger.current.getBoundingClientRect()
          const width = Math.min(208, document.documentElement.clientWidth - 16)
          Object.assign(event.currentTarget.style, {
            width: String(width) + 'px',
            left: String(Math.max(8, right - width) + window.scrollX) + 'px',
            top: String(bottom + window.scrollY + 6) + 'px'
          })
        }}
        onToggle={(event) => {
          const expanded = event.newState === 'open'
          setOpen(expanded)
          if (expanded) event.currentTarget.querySelector('button')?.focus({ preventScroll: true })
        }}
      >
        <Button
          as="btn"
          size="sm"
          variant="subtle"
          className="min-h-10 w-full justify-start border-transparent px-2"
          onClick={() => {
            setMessage('')
            downloadMeasurementCsv(rows)
            closeMenu()
          }}
        >
          Descargar CSV
        </Button>
        <Button
          as="btn"
          size="sm"
          variant="subtle"
          className="min-h-10 w-full justify-start border-transparent px-2"
          onClick={() => {
            closeMenu()
            setMessage(openMeasurementPrintView(rows) ? '' : 'Permite las ventanas emergentes para guardar el PDF.')
          }}
        >
          Guardar como PDF
        </Button>
      </div>
      <p className={cn('text-sm text-text', message ? 'mt-2' : 'sr-only')} role="status">
        {message}
      </p>
    </>
  )
}
