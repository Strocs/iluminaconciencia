export interface MapMark {
  id: string
  name: string
  instrumentType: 'TESS-W' | 'TESS-4C' | 'SQC'
  position: { lat: number; lng: number }
  bortleLevel: number | null
  stationInfo?: {
    location: string | null
    status: 'ON' | 'OFF' | null
    lastUpdate: string | null
    funding: string | null
  }
  skyBrightness?: {
    median: number
    periodStart: string | null
    periodEnd: string | null
  }
  demoLocation?: 'Coquimbo' | 'La Serena'
  detailHref?: string
}

export interface MapGroup {
  id: string
  position: MapMark['position']
  members: MapMark[]
}
