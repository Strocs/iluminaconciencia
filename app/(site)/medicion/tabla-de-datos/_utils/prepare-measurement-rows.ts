import 'server-only'
import { normalizeInstrumentRegion } from '@/_dal/points/normalizeInstrumentRegion'
import type { Instrument } from '@/_dal/points/getInstruments'
import { getInstrumentRoutes } from '@/_dal/points/instrumentRoutes'
import { getMeasurementPeriod } from '@/_dal/points/getMeasurementPeriod'
import type { MeasurementRow } from './measurement-row'

const dateOptions = { dateStyle: 'medium', timeZone: 'America/Santiago' } as const
const timestampFormat = new Intl.DateTimeFormat('es-CL', { ...dateOptions, timeStyle: 'short' })
const magnitudeFormat = new Intl.NumberFormat('es-CL', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
const temperatureFormat = new Intl.NumberFormat('es-CL', { maximumFractionDigits: 2 })
const coordinateFormat = new Intl.NumberFormat('es-CL', { maximumFractionDigits: 6 })

function formatNumber(value: number | null, format: Intl.NumberFormat) {
  return value === null ? null : format.format(value)
}

function parseTimestamp(value: string | null) {
  const timestamp = value ? Date.parse(value) : NaN
  return Number.isFinite(timestamp) ? timestamp : null
}

export function prepareMeasurementRows(instruments: Instrument[]): MeasurementRow[] {
  const detailHrefs = new Map(getInstrumentRoutes(instruments).map(({ instrument, href }) => [instrument.id, href]))

  return instruments.map((instrument) => {
    const { medianMagnitude, lastMagnitude, ambientTemperature, skyTemperature } = instrument
    const lastUpdate = parseTimestamp(instrument.lastUpdate)

    return {
      id: instrument.id,
      name: instrument.name,
      detailHref: detailHrefs.get(instrument.id) ?? null,
      location: instrument.location?.trim() || null,
      commune: instrument.commune?.trim() || null,
      region: normalizeInstrumentRegion(instrument.region),
      instrumentType: instrument.instrumentType,
      status: instrument.status === 'ON' || instrument.status === 'OFF' ? instrument.status : null,
      bortleLevel: instrument.bortleLevel,
      medianMagnitude,
      medianPeriod:
        medianMagnitude === null ? null : getMeasurementPeriod(instrument.medianPeriodStart, instrument.medianPeriodEnd),
      lastUpdate,
      lastMagnitude,
      ambientTemperature,
      skyTemperature,
      latitude: instrument.position.lat,
      longitude: instrument.position.lng,
      funding: instrument.funding,
      labels: {
        medianMagnitude: formatNumber(medianMagnitude, magnitudeFormat),
        lastUpdate: lastUpdate === null ? null : timestampFormat.format(lastUpdate),
        lastMagnitude: formatNumber(lastMagnitude, magnitudeFormat),
        ambientTemperature: formatNumber(ambientTemperature, temperatureFormat),
        skyTemperature: formatNumber(skyTemperature, temperatureFormat),
        latitude: coordinateFormat.format(instrument.position.lat),
        longitude: coordinateFormat.format(instrument.position.lng)
      }
    }
  })
}
