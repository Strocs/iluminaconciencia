export type MeasurementPeriod = { start: number; end: number; label: string }

export type MeasurementRow = {
  id: string
  name: string
  detailHref: string | null
  location: string | null
  commune: string | null
  region: string | null
  instrumentType: 'TESS-W' | 'TESS-4C'
  status: 'ON' | 'OFF' | null
  bortleLevel: number | null
  medianMagnitude: number | null
  medianPeriod: MeasurementPeriod | null
  lastUpdate: number | null
  lastMagnitude: number | null
  ambientTemperature: number | null
  skyTemperature: number | null
  latitude: number
  longitude: number
  funding: string | null
  labels: {
    medianMagnitude: string | null
    lastUpdate: string | null
    lastMagnitude: string | null
    ambientTemperature: string | null
    skyTemperature: string | null
    latitude: string
    longitude: string
  }
}

export function getSharedMeasurementPeriod(rows: readonly MeasurementRow[]): MeasurementPeriod | null {
  let shared: MeasurementPeriod | null = null

  for (const row of rows) {
    if (row.medianMagnitude === null) continue
    const period = row.medianPeriod
    if (!period || (shared && (period.start !== shared.start || period.end !== shared.end))) return null
    shared = period
  }

  return shared
}
