export type MeasurementPeriod = readonly [start: number, end: number]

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
}

export function getSharedMeasurementPeriod(rows: readonly MeasurementRow[]): MeasurementPeriod | null {
  let shared: MeasurementPeriod | null = null

  for (const row of rows) {
    if (row.medianMagnitude === null) continue
    const period = row.medianPeriod
    if (!period || (shared && (period[0] !== shared[0] || period[1] !== shared[1]))) return null
    shared = period
  }

  return shared
}
