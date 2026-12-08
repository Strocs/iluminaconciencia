import type { Instrument } from './getInstruments'
import { normalizeInstrumentRegion } from './normalizeInstrumentRegion'

const placeNameComparison = new Intl.Collator('es-CL', { sensitivity: 'base' })

export function formatStationLocation({ location, commune, region }: Pick<Instrument, 'location' | 'commune' | 'region'>) {
  const normalizedRegion = normalizeInstrumentRegion(region)
  const parts: string[] = []

  for (const rawName of [location, commune, normalizedRegion]) {
    const name = rawName?.trim()
    if (name && !parts.some((part) => placeNameComparison.compare(part, name) === 0)) parts.push(name)
  }

  return parts.join(', ') || null
}
