export enum SqcSiteType {
  ProfessionalObservatory = 'Observatorio profesional',
  NatureArea = 'Área de la naturaleza'
}

interface MapMarkBase {
  id: string
  name: string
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
  detailHref?: string
}

interface TessMapMark extends MapMarkBase {
  instrumentType: 'TESS-W' | 'TESS-4C'
}

export interface SqcDemoMark extends MapMarkBase {
  instrumentType: 'SQC'
  demoLocation: 'Coquimbo' | 'La Serena'
  lastObservationDate: string // Fecha de calendario (AAAA-MM-DD), sin hora ni zona horaria.
  siteType: SqcSiteType
  visibility: 'public' | 'private'
  funding?: string
}

export type MapMark = TessMapMark | SqcDemoMark

export interface MapGroup {
  id: string
  position: MapMark['position']
  members: MapMark[]
}
