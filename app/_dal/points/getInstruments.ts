import 'server-only'
import { cacheLife, cacheTag } from 'next/cache'
import { z } from 'zod'
import { getApiBaseUrl } from '../api'

const instrumentId = z
  .string()
  .max(64)
  .regex(/^stars[0-9]+$/)
const instrumentSchema = z
  .object({
    id: instrumentId,
    name: z.string().trim().min(1),
    type: z.enum(['TESS-W', 'TESS4C']),
    lat: z.number().min(-90).max(90),
    lon: z.number().min(-180).max(180),
    commune: z.string().nullable(),
    location: z.string().nullable(),
    region: z.string().nullable(),
    active: z.boolean(),
    status_display: z.string(),
    last_update: z.string().nullable(),
    financiamiento_display: z.string().nullish().catch(null),
    median_magnitude: z.number().nullable(),
    start_time_median_magnitude: z.string().nullable(),
    stop_time_median_magnitude: z.string().nullable(),
    bortle_level: z.number().int().min(1).max(9).nullable()
  })
  .transform((instrument) => ({
    id: instrument.id,
    name: instrument.name,
    instrumentType: instrument.type === 'TESS4C' ? ('TESS-4C' as const) : instrument.type,
    position: { lat: instrument.lat, lng: instrument.lon },
    commune: instrument.commune,
    location: instrument.location,
    region: instrument.region,
    active: instrument.active,
    status: instrument.status_display,
    lastUpdate: instrument.last_update,
    funding: instrument.financiamiento_display?.trim() || null,
    medianMagnitude: instrument.median_magnitude,
    medianPeriodStart: instrument.start_time_median_magnitude,
    medianPeriodEnd: instrument.stop_time_median_magnitude,
    bortleLevel: instrument.bortle_level
  }))

const telemetrySchema = z
  .object({
    last_magnitude: z.number().nullish().catch(null),
    last_ambient_temperature: z.number().nullish().catch(null),
    last_sky_temperature: z.number().nullish().catch(null)
  })
  .transform((telemetry) => ({
    lastMagnitude: telemetry.last_magnitude ?? null,
    ambientTemperature: telemetry.last_ambient_temperature ?? null,
    skyTemperature: telemetry.last_sky_temperature ?? null
  }))

const instrumentWithTelemetrySchema = instrumentSchema.and(telemetrySchema)

export type Instrument = z.output<typeof instrumentWithTelemetrySchema>

const catalogSchema = z
  .array(instrumentWithTelemetrySchema)
  .refine(
    (instruments) => new Set(instruments.map(({ id }) => id)).size === instruments.length,
    'Instrument IDs must be unique'
  )

function getStationImageUrl(value: string | null | undefined) {
  if (!value || !URL.canParse(value)) return null

  const url = new URL(value)
  return url.origin === 'https://backendilumina.s3.amazonaws.com' &&
    url.pathname.startsWith('/tess_location/') &&
    !url.username &&
    !url.password
    ? url.href
    : null
}

const instrumentDetailSchema = instrumentWithTelemetrySchema.and(
  z.object({ image: z.string().nullish().catch(null) }).transform(({ image }) => ({ imageUrl: getStationImageUrl(image) }))
)

function fetchInstruments(starId?: string) {
  const url = new URL('instruments/?format=json', getApiBaseUrl())
  if (starId !== undefined) url.searchParams.set('id', starId)

  return fetch(url, { signal: AbortSignal.timeout(10000) })
}

export async function getInstruments() {
  'use cache'

  cacheLife('hours')
  cacheTag('instruments')

  const response = await fetchInstruments()
  if (!response.ok) throw new Error(`Instruments catalog request failed: HTTP ${response.status}`)

  return catalogSchema.parse(await response.json())
}

export async function getInstrumentById(starId: string) {
  'use cache'

  const id = instrumentId.parse(starId)
  cacheLife('hours')
  cacheTag(`instrument:${id}`)

  const response = await fetchInstruments(id)
  if (response.status === 404) return null
  if (!response.ok) throw new Error(`Instrument lookup failed: HTTP ${response.status}`)

  const [instrument] = z.tuple([instrumentDetailSchema]).parse(await response.json())
  if (instrument.id !== id) throw new Error('Instrument lookup returned a different ID')

  return instrument
}
