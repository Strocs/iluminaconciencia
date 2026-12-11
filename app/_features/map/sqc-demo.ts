import { SqcSiteType, type SqcDemoMark } from './types'

// Registros ficticios: las coordenadas, las fechas de observación y el financiamiento son de demostración.
const demoSites: Pick<
  SqcDemoMark,
  'position' | 'demoLocation' | 'lastObservationDate' | 'siteType' | 'visibility' | 'funding'
>[] = [
  {
    position: { lat: -29.96, lng: -71.34 },
    demoLocation: 'Coquimbo',
    lastObservationDate: '2025-05-12',
    siteType: SqcSiteType.ProfessionalObservatory,
    visibility: 'public',
    funding: 'Fondo de Cielos Oscuros'
  },
  {
    position: { lat: -29.98, lng: -71.31 },
    demoLocation: 'Coquimbo',
    lastObservationDate: '2025-05-10',
    siteType: SqcSiteType.ProfessionalObservatory,
    visibility: 'private'
  },
  {
    position: { lat: -30.01, lng: -71.35 },
    demoLocation: 'Coquimbo',
    lastObservationDate: '2025-05-08',
    siteType: SqcSiteType.NatureArea,
    visibility: 'public'
  },
  {
    position: { lat: -30.03, lng: -71.3 },
    demoLocation: 'Coquimbo',
    lastObservationDate: '2025-05-11',
    siteType: SqcSiteType.NatureArea,
    visibility: 'private',
    funding: 'Programa de Monitoreo Nocturno'
  },
  {
    position: { lat: -30.05, lng: -71.33 },
    demoLocation: 'Coquimbo',
    lastObservationDate: '2025-05-06',
    siteType: SqcSiteType.ProfessionalObservatory,
    visibility: 'public'
  },
  {
    position: { lat: -29.87, lng: -71.27 },
    demoLocation: 'La Serena',
    lastObservationDate: '2025-05-09',
    siteType: SqcSiteType.NatureArea,
    visibility: 'public'
  },
  {
    position: { lat: -29.89, lng: -71.23 },
    demoLocation: 'La Serena',
    lastObservationDate: '2025-05-07',
    siteType: SqcSiteType.NatureArea,
    visibility: 'private'
  },
  {
    position: { lat: -29.91, lng: -71.26 },
    demoLocation: 'La Serena',
    lastObservationDate: '2025-05-13',
    siteType: SqcSiteType.ProfessionalObservatory,
    visibility: 'public'
  },
  {
    position: { lat: -29.92, lng: -71.2 },
    demoLocation: 'La Serena',
    lastObservationDate: '2025-05-12',
    siteType: SqcSiteType.ProfessionalObservatory,
    visibility: 'private'
  },
  {
    position: { lat: -29.85, lng: -71.22 },
    demoLocation: 'La Serena',
    lastObservationDate: '2025-05-05',
    siteType: SqcSiteType.NatureArea,
    visibility: 'private'
  }
]

export const sqcDemoMarks = demoSites.map<SqcDemoMark>((site, index) => ({
  ...site,
  id: `sqc-demo-${index + 1}`,
  name: `SQC · ${site.demoLocation} · Demostración ${index + 1}`,
  instrumentType: 'SQC',
  bortleLevel: null
}))
