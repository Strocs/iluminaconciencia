import Image from 'next/image'
import { notFound } from 'next/navigation'
import type { ReactNode } from 'react'
import { SectionHeading } from '@/_components/SectionHeading'
import { getInstrumentById, getInstruments } from '@/_dal/points/getInstruments'
import { getInstrumentRoutes } from '@/_dal/points/instrumentRoutes'
import { getBortleClass } from '@/_features/bortle/lookup'
import { Breadcrumbs } from '../../../_components/Breadcrumbs'
import { DefaultSidebar } from '../../../_features/sidebar'

const dateOptions = { dateStyle: 'medium', timeZone: 'America/Santiago' } as const
const dateFormat = new Intl.DateTimeFormat('es-CL', dateOptions)
const timestampFormat = new Intl.DateTimeFormat('es-CL', { ...dateOptions, timeStyle: 'short' })
const measurementFormat = new Intl.NumberFormat('es-CL', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
const coordinateFormat = new Intl.NumberFormat('es-CL', { maximumFractionDigits: 5 })
const placeNameComparison = new Intl.Collator('es-CL', { sensitivity: 'base' })

function formatLocation(location: string | null, commune: string | null, region: string | null) {
  const regionName = region?.trim().replace(/^regi[oó]n de\s+/i, '')
  const normalizedRegion = regionName?.replace(/^acatama$/i, 'Atacama').replace(/^valpara[ií]so$/i, 'Valparaíso')
  const parts: string[] = []
  for (const value of [location, commune, normalizedRegion]) {
    const name = value?.trim()
    if (name && !parts.some((part) => placeNameComparison.compare(part, name) === 0)) parts.push(name)
  }
  return parts.join(', ') || undefined
}

function formatMedianPeriod(start: string | null, end: string | null) {
  if (!start || !end) return null
  const from = Date.parse(start)
  const to = Date.parse(end)
  if (!Number.isFinite(from) || !Number.isFinite(to) || from > to) return null
  return dateFormat.formatRange(from, to)
}

function DetailFact({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="space-y-1">
      <dt className="text-sm font-semibold text-foreground">{label}</dt>
      <dd className="text-text">{children}</dd>
    </div>
  )
}

export async function generateStaticParams() {
  const routes = getInstrumentRoutes(await getInstruments())
  return routes.map(({ params }) => params)
}

export default async function PuntoPage({ params }: PageProps<'/medicion/[instrumento]/[punto]'>) {
  const { instrumento, punto } = await params
  const routes = getInstrumentRoutes(await getInstruments())
  const route = routes.find(({ params }) => params.instrumento === instrumento && params.punto === punto)
  if (!route) notFound()

  const detail = await getInstrumentById(route.instrument.id).catch(() => {
    console.warn('Instrument detail unavailable; using the catalog summary')
    return null
  })
  const point = detail ?? route.instrument
  const location = formatLocation(point.location, point.commune, point.region)
  const status = point.status === 'ON' ? 'En línea' : point.status === 'OFF' ? 'Fuera de línea' : 'No informado'
  const lastUpdate = point.lastUpdate ? Date.parse(point.lastUpdate) : NaN
  const bortle = getBortleClass(point.bortleLevel)
  const median = point.medianMagnitude === 0 ? null : point.medianMagnitude
  const period = median == null ? null : formatMedianPeriod(point.medianPeriodStart, point.medianPeriodEnd)
  const lastMagnitude = detail?.lastMagnitude
  const ambientTemperature = detail?.ambientTemperature
  const skyTemperature = detail?.skyTemperature
  const hasTelemetry = lastMagnitude != null || ambientTemperature != null || skyTemperature != null

  return (
    <div className="grid grid-cols-1 gap-10">
      <div className="min-w-0">
        <Breadcrumbs
          items={[{ label: 'Inicio', href: '/' }, { label: 'Medición', href: '/medicion' }, { label: point.name }]}
        />
        <SectionHeading as="h1" eyebrow="MEDICIÓN / PUNTO" title={point.name} subtitle={location} />
      </div>
      <div className="container mx-auto grid grid-cols-1 gap-10 2xl:grid-cols-[minmax(0,1fr)_17rem]">
        <div className="mx-auto grid w-full max-w-3xl min-w-0 gap-8">
          {detail?.imageUrl && (
            <div className="relative aspect-video overflow-hidden rounded-lg border border-border bg-background">
              <Image
                src={detail.imageUrl}
                alt={`Fotografía del punto de medición ${point.name}`}
                fill
                unoptimized
                className="object-contain"
              />
            </div>
          )}
          <section aria-labelledby="station-operation" className="space-y-4 border-b border-border pb-6">
            <h2 id="station-operation" className="font-heading text-xl font-semibold text-primary">
              Operatividad
            </h2>
            <dl className="grid gap-4 sm:grid-cols-2">
              <DetailFact label="Instrumento">{point.instrumentType}</DetailFact>
              <DetailFact label="Estado informado">{status}</DetailFact>
              {point.lastUpdate && Number.isFinite(lastUpdate) && (
                <DetailFact label="Última actualización informada">
                  <time dateTime={point.lastUpdate}>{timestampFormat.format(lastUpdate)}</time>
                </DetailFact>
              )}
            </dl>
          </section>
          <section aria-labelledby="sky-quality" className="space-y-4 border-b border-border pb-6">
            <h2 id="sky-quality" className="font-heading text-xl font-semibold text-primary">
              Calidad del cielo
            </h2>
            {bortle || median != null ? (
              <dl className="grid gap-4 sm:grid-cols-2">
                {bortle && (
                  <DetailFact label="Nivel de Bortle">
                    {bortle.label} · {bortle.name}
                  </DetailFact>
                )}
                {median != null && (
                  <DetailFact label="Mediana del brillo del cielo">
                    {measurementFormat.format(median)} mag/arcsec²
                    {period && <span className="block text-sm">{period}</span>}
                  </DetailFact>
                )}
              </dl>
            ) : (
              <p className="text-text">Sin datos de calidad del cielo.</p>
            )}
          </section>
          {hasTelemetry && (
            <section aria-labelledby="latest-reading" className="space-y-4 border-b border-border pb-6">
              <h2 id="latest-reading" className="font-heading text-xl font-semibold text-primary">
                Últimas lecturas informadas
              </h2>
              <dl className="grid gap-4 sm:grid-cols-2">
                {lastMagnitude != null && (
                  <DetailFact label="Brillo del cielo">
                    {measurementFormat.format(lastMagnitude)} mag/arcsec²
                  </DetailFact>
                )}
                {ambientTemperature != null && (
                  <DetailFact label="Temperatura ambiente">
                    {measurementFormat.format(ambientTemperature)} °C
                  </DetailFact>
                )}
                {skyTemperature != null && (
                  <DetailFact label="Temperatura del cielo">{measurementFormat.format(skyTemperature)} °C</DetailFact>
                )}
              </dl>
            </section>
          )}
          <section aria-labelledby="station-information" className="space-y-4">
            <h2 id="station-information" className="font-heading text-xl font-semibold text-primary">
              Información técnica
            </h2>
            <dl className="grid gap-4 sm:grid-cols-2">
              <DetailFact label="Latitud y longitud">
                {coordinateFormat.format(point.position.lat)} · {coordinateFormat.format(point.position.lng)}
              </DetailFact>
              {point.funding && <DetailFact label="Financiamiento">{point.funding}</DetailFact>}
            </dl>
          </section>
        </div>
        <DefaultSidebar />
      </div>
    </div>
  )
}
