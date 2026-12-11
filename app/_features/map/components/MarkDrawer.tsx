'use client'

import type { RefObject } from 'react'
import { Button } from '@/_components/Button'
import { getMeasurementPeriod } from '@/_dal/points/getMeasurementPeriod'
import { getBortleClass } from '@/_features/bortle/lookup'
import { cn } from '@/_utils/cn'
import type { MapMark } from '../types'
import { MapPanelScrollArea } from './MapPanelScrollArea'

const stationUpdateFormat = new Intl.DateTimeFormat('es-CL', {
  dateStyle: 'medium',
  timeStyle: 'short',
  timeZone: 'America/Santiago'
})

// Las fechas SQC son días de calendario, no instantes que se convierten a la hora local.
const sqcObservationFormat = new Intl.DateTimeFormat('es-CL', {
  dateStyle: 'medium',
  timeZone: 'UTC'
})

const stationStatusLabels = { ON: 'En línea', OFF: 'Fuera de línea' }

interface MapMarkDrawerProps {
  floating?: boolean
  marks: MapMark[]
  selectedId: string | null
  open: boolean
  mobile: boolean
  inert: boolean
  closeButtonRef: RefObject<HTMLButtonElement | null>
  listRef: RefObject<HTMLDivElement | null>
  onClose: () => void
}

function MemberArticle({ mark, selected, floating }: { mark: MapMark; selected: boolean; floating: boolean }) {
  const isCamera = mark.instrumentType === 'SQC'
  const bortle = isCamera ? undefined : getBortleClass(mark.bortleLevel)
  const brightness = mark.skyBrightness
  const period = brightness ? getMeasurementPeriod(brightness.periodStart, brightness.periodEnd)?.label : null
  const station = mark.stationInfo
  const lastUpdate = station?.lastUpdate ? Date.parse(station.lastUpdate) : NaN

  return (
    <article
      tabIndex={-1}
      data-map-member={mark.id}
      aria-label={mark.name}
      className={cn(
        'scroll-my-2 border border-transparent p-2 text-sm/relaxed focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary',
        selected && 'border-border bg-primary/5',
        selected && !floating ? 'rounded-md' : 'rounded-lg'
      )}
    >
      <h4 className="border-b border-border pb-3 font-body text-base leading-tight font-bold text-primary">
        {isCamera && mark.visibility === 'public' && (
          <svg
            role="img"
            aria-label="Datos públicos"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            className="float-right mt-0.5 ml-2 size-4 text-text"
          >
            <title>Datos públicos</title>
            <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
            <circle cx="12" cy="12" r="3" />
          </svg>
        )}
        {mark.name}
        {isCamera && <span className="mt-1 block text-xs font-normal text-text">Datos ficticios</span>}
      </h4>
      {isCamera ? (
        <dl className="grid gap-3 border-b border-border py-4 text-sm/relaxed">
          <div>
            <dt className="font-semibold text-foreground">Instrumento</dt>
            <dd>{mark.instrumentType}</dd>
          </div>
          <div>
            <dt className="font-semibold text-foreground">Ubicación</dt>
            <dd>{mark.demoLocation}</dd>
          </div>
          <div>
            <dt className="font-semibold text-foreground">Última observación</dt>
            <dd>
              <time dateTime={mark.lastObservationDate}>
                {sqcObservationFormat.format(Date.parse(mark.lastObservationDate))}
              </time>
            </dd>
          </div>
          <div>
            <dt className="font-semibold text-foreground">Tipo de sitio</dt>
            <dd>{mark.siteType}</dd>
          </div>
          {mark.funding && (
            <div>
              <dt className="font-semibold text-foreground">Financiamiento</dt>
              <dd>{mark.funding}</dd>
            </div>
          )}
        </dl>
      ) : (
        <dl className="grid gap-3 border-b border-border py-4 text-sm/relaxed">
          <div>
            <dt className="font-semibold text-foreground">Instrumento</dt>
            <dd>{mark.instrumentType}</dd>
          </div>
          {station?.location && (
            <div>
              <dt className="font-semibold text-foreground">Ubicación</dt>
              <dd>{station.location}</dd>
            </div>
          )}
          {station?.status && (
            <div>
              <dt className="font-semibold text-foreground">Estado operativo</dt>
              <dd>{stationStatusLabels[station.status]}</dd>
            </div>
          )}
          {Number.isFinite(lastUpdate) && (
            <div>
              <dt className="font-semibold text-foreground">Última actualización informada</dt>
              <dd>
                <time dateTime={station?.lastUpdate ?? undefined}>{stationUpdateFormat.format(lastUpdate)}</time>
              </dd>
            </div>
          )}
          {brightness && (
            <div>
              <dt className="font-semibold text-foreground">Mediana del brillo del cielo</dt>
              <dd>
                {brightness.median.toLocaleString('es-CL', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}{' '}
                mag/arcsec²{period && <span className="block">{period}</span>}
              </dd>
            </div>
          )}
        </dl>
      )}
      {bortle && (
        <div className="min-h-28 border-b border-border py-3 text-sm/relaxed">
          <div className="flex items-start gap-3">
            <span className="rotate-180 text-xs font-semibold text-foreground [writing-mode:vertical-rl]">
              Nivel de Bortle
            </span>
            <div className="flex flex-col items-center gap-1">
              <span className="font-body text-6xl/[0.9] font-bold text-foreground">{bortle.label}</span>
              <span
                aria-hidden="true"
                className="size-5 shrink-0 rounded-full"
                style={{ backgroundColor: bortle.color }}
              />
            </div>
            <div className="min-w-0">
              <p className="leading-tight font-semibold text-foreground">{bortle.name}</p>
              <p className="mt-1 text-xs leading-relaxed text-text">
                SQM <span>{bortle.sqmRange}</span> mag/arcsec²
              </p>
            </div>
          </div>
        </div>
      )}
      {!isCamera && station?.funding && (
        <dl className="pt-3 text-xs text-text">
          <dt className="font-semibold">Financiamiento</dt>
          <dd>{station.funding}</dd>
        </dl>
      )}
      {!isCamera && mark.detailHref && (
        <Button href={mark.detailHref} variant="important" size="sm" className="mt-3 w-full">
          Más información<span className="sr-only"> de {mark.name}</span>
        </Button>
      )}
    </article>
  )
}

export function MapMarkDrawer({
  floating = false,
  marks,
  selectedId,
  open,
  mobile,
  inert,
  closeButtonRef,
  listRef,
  onClose
}: MapMarkDrawerProps) {
  return (
    <div
      aria-hidden={!open}
      data-open={open ? '' : undefined}
      className={cn(
        'pointer-events-none absolute inset-y-0 right-0 left-auto z-20 w-full md:static md:inset-auto md:z-auto md:flex md:w-0 md:flex-none md:justify-end md:overflow-hidden md:transition-[width] md:duration-200 md:ease-in-out md:data-open:w-[calc(var(--drawer-width)+var(--drawer-gap))] md:motion-reduce:transition-none md:motion-reduce:duration-0',
        floating &&
          'md:absolute md:inset-y-3 md:right-3 md:left-auto md:z-20 md:w-(--drawer-width) md:overflow-clip md:transition-none md:data-open:w-(--drawer-width)'
      )}
    >
      <aside
        id="mark-drawer"
        aria-label={marks.length === 1 ? marks[0].name : 'Detalles de los instrumentos agrupados'}
        role={mobile && open ? 'dialog' : undefined}
        aria-modal={mobile && open ? true : undefined}
        inert={inert}
        data-open={open ? '' : undefined}
        className={cn(
          'pointer-events-none absolute inset-y-0 right-0 left-auto flex min-h-0 w-full max-w-3/4 shrink-0 translate-x-full flex-col self-stretch overflow-hidden rounded-lg border border-border bg-background p-4 transition-[translate] duration-200 ease-in-out data-open:pointer-events-auto data-open:translate-x-0 motion-reduce:transition-none motion-reduce:duration-0 md:static md:w-(--drawer-width) md:max-w-none md:translate-x-0 md:rounded-none md:border-0 md:bg-transparent md:px-1 md:transition-none',
          floating &&
            'md:absolute md:inset-0 md:w-full md:translate-x-full md:rounded-lg md:border md:bg-background md:px-4 md:transition-[translate] md:duration-200 md:data-open:translate-x-0'
        )}
      >
        <h3 className="shrink-0 border-b border-border pb-3 font-body text-base font-normal text-primary">
          {marks.length > 1 ? `${marks.length} instrumentos en este punto` : 'Detalle del instrumento'}
        </h3>
        <MapPanelScrollArea ref={listRef} className="space-y-4 py-3">
          {marks.map((mark) => (
            <MemberArticle key={mark.id} mark={mark} selected={selectedId === mark.id} floating={!!floating} />
          ))}
        </MapPanelScrollArea>
        <Button
          as="btn"
          ref={closeButtonRef}
          size="sm"
          onClick={onClose}
          data-drawer-close
          className="mt-2 w-full shrink-0"
        >
          Cerrar
        </Button>
      </aside>
    </div>
  )
}
