import 'server-only'
import { cacheLife } from 'next/cache'
import { getInstruments } from '@/_dal/points/getInstruments'
import { getInstrumentRoutes } from '@/_dal/points/instrumentRoutes'
import { sqcDemoMarks } from '../sqc-demo'
import type { MapGroup, MapMark } from '../types'

const TOLERANCE_METERS = 5
const EARTH_RADIUS_METERS = 6371008.8

function distanceMeters(a: MapMark, b: MapMark) {
  const radians = Math.PI / 180
  const latitudeDelta = (b.position.lat - a.position.lat) * radians
  const longitudeDelta = (b.position.lng - a.position.lng) * radians
  const haversine =
    Math.sin(latitudeDelta / 2) ** 2 +
    Math.cos(a.position.lat * radians) * Math.cos(b.position.lat * radians) * Math.sin(longitudeDelta / 2) ** 2
  return 2 * EARTH_RADIUS_METERS * Math.asin(Math.sqrt(Math.min(1, haversine)))
}

async function prepareMapData(marks: MapMark[], toleranceMeters: number) {
  'use cache'

  cacheLife({ stale: 300, revalidate: 604800, expire: 2592000 })

  const ordered = marks.toSorted((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0))
  const ids = new Set<string>()
  for (const mark of ordered) {
    if (ids.has(mark.id)) throw new Error(`Duplicate map instrument ID: ${mark.id}`)
    ids.add(mark.id)
    if (!Number.isFinite(mark.position.lat) || !Number.isFinite(mark.position.lng)) {
      throw new Error(`Invalid map coordinates: ${mark.id}`)
    }
  }

  const neighbors = ordered.map(() => new Set<number>())
  for (let i = 0; i < ordered.length; i++) {
    for (let j = i + 1; j < ordered.length; j++) {
      if (distanceMeters(ordered[i], ordered[j]) <= toleranceMeters) {
        neighbors[i].add(j)
        neighbors[j].add(i)
      }
    }
  }

  // Detect every four-member clique before partitioning; never disguise an oversized site as smaller groups.
  for (let i = 0; i < ordered.length; i++) {
    const candidates = [...neighbors[i]].filter((index) => index > i)
    for (let a = 0; a < candidates.length; a++) {
      for (let b = a + 1; b < candidates.length; b++) {
        if (!neighbors[candidates[a]].has(candidates[b])) continue
        for (let c = b + 1; c < candidates.length; c++) {
          if (neighbors[candidates[a]].has(candidates[c]) && neighbors[candidates[b]].has(candidates[c])) {
            const members = [i, candidates[a], candidates[b], candidates[c]].map((index) => ordered[index].id)
            throw new Error(`Map proximity group exceeds three instruments: ${members.join(', ')}`)
          }
        }
      }
    }
  }

  const partitions: number[][] = []
  for (let index = 0; index < ordered.length; index++) {
    // Complete linkage, not connected components: all pairwise distances must fit the tolerance.
    const partition = partitions.find((members) => members.every((member) => neighbors[index].has(member)))
    if (partition) partition.push(index)
    else partitions.push([index])
  }
  const groups: MapGroup[] = partitions.map((indices) => {
    const members = indices.map((index) => ordered[index])
    return {
      id: JSON.stringify(members.map(({ id }) => id)),
      // The first stable member anchors the group; source coordinates remain untouched.
      position: members[0].position,
      members
    }
  })

  return {
    marks: ordered,
    groups,
    pointCount: marks.filter((mark) => mark.instrumentType !== 'SQC').length,
    demoCount: marks.filter((mark) => mark.instrumentType === 'SQC').length
  }
}

const placeNameComparison = new Intl.Collator('es-CL', { sensitivity: 'base' })

function formatStationLocation({ location, commune, region }: Awaited<ReturnType<typeof getInstruments>>[number]) {
  const regionName = region?.trim().replace(/^regi[oó]n de\s+/i, '')
  const normalizedRegion = regionName?.replace(/^acatama$/i, 'Atacama').replace(/^valpara[ií]so$/i, 'Valparaíso')
  const parts: string[] = []

  for (const rawName of [location, commune, normalizedRegion]) {
    const name = rawName?.trim()
    if (name && !parts.some((part) => placeNameComparison.compare(part, name) === 0)) parts.push(name)
  }

  return parts.join(', ') || null
}

export async function getMapData() {
  const instruments = await getInstruments().catch(() => {
    console.warn('TESS catalog unavailable; showing only SQC demonstrations')
    return []
  })
  const detailHrefs = new Map(getInstrumentRoutes(instruments).map(({ instrument, href }) => [instrument.id, href]))
  const tessMarks = instruments.map<MapMark>((instrument) => ({
    id: instrument.id,
    name: instrument.name,
    position: instrument.position,
    instrumentType: instrument.instrumentType,
    bortleLevel: instrument.bortleLevel,
    stationInfo: {
      location: formatStationLocation(instrument),
      status: instrument.status === 'ON' || instrument.status === 'OFF' ? instrument.status : null,
      lastUpdate: instrument.lastUpdate,
      funding: instrument.funding
    },
    skyBrightness:
      instrument.medianMagnitude != null && instrument.medianMagnitude !== 0
        ? {
            median: instrument.medianMagnitude,
            periodStart: instrument.medianPeriodStart,
            periodEnd: instrument.medianPeriodEnd
          }
        : undefined,
    detailHref: detailHrefs.get(instrument.id)
  }))

  return prepareMapData([...tessMarks, ...sqcDemoMarks], TOLERANCE_METERS)
}
