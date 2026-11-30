import 'server-only'
import type { getInstruments } from '@/_dal/points/getInstruments'
import { getInstrumentRoutes } from '@/_dal/points/instrumentRoutes'
import type { MeasurementPeriod, MeasurementRow } from './measurement-row'

function parseTimestamp(value: string | null) {
  const timestamp = value ? Date.parse(value) : NaN
  return Number.isFinite(timestamp) ? timestamp : null
}

function parsePeriod(from: string | null, to: string | null): MeasurementPeriod | null {
  const start = parseTimestamp(from)
  const end = parseTimestamp(to)
  return start !== null && end !== null && start <= end ? [start, end] : null
}

function normalizeRegion(region: string | null) {
  return (
    region
      ?.trim()
      .replace(/^regi[oó]n de\s+/i, '')
      .replace(/^acatama$/i, 'Atacama')
      .replace(/^valpara[ií]so$/i, 'Valparaíso') || null
  )
}

export function prepareMeasurementRows(instruments: Awaited<ReturnType<typeof getInstruments>>): MeasurementRow[] {
  const detailHrefs = new Map(getInstrumentRoutes(instruments).map(({ instrument, href }) => [instrument.id, href]))

  return instruments.map((instrument) => {
    const { medianMagnitude } = instrument

    return {
      id: instrument.id,
      name: instrument.name,
      detailHref: detailHrefs.get(instrument.id) ?? null,
      location: instrument.location?.trim() || null,
      commune: instrument.commune?.trim() || null,
      region: normalizeRegion(instrument.region),
      instrumentType: instrument.instrumentType,
      status: instrument.status === 'ON' || instrument.status === 'OFF' ? instrument.status : null,
      bortleLevel: instrument.bortleLevel,
      medianMagnitude,
      medianPeriod:
        medianMagnitude === null ? null : parsePeriod(instrument.medianPeriodStart, instrument.medianPeriodEnd),
      lastUpdate: parseTimestamp(instrument.lastUpdate),
      lastMagnitude: instrument.lastMagnitude,
      ambientTemperature: instrument.ambientTemperature,
      skyTemperature: instrument.skyTemperature,
      latitude: instrument.position.lat,
      longitude: instrument.position.lng,
      funding: instrument.funding
    }
  })
}
