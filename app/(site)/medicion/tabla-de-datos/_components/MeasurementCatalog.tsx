import type { ReactNode } from 'react'
import { getInstruments } from '@/_dal/points/getInstruments'
import { ResponsiveSidebar } from '../../../_features/sidebar/_components/ResponsiveSidebar'
import { prepareMeasurementRows } from '../_utils/prepare-measurement-rows'
import { MeasurementComparison } from './MeasurementComparison'

export async function MeasurementCatalog({ editorial }: { editorial: ReactNode }) {
  const instruments = await getInstruments().catch(() => {
    console.warn('Instruments catalog unavailable for the measurement table')
    return null
  })

  if (!instruments?.length) {
    return (
      <>
        <p className="text-text">
          {instruments === null ? 'No se pudo cargar la tabla' : 'No hay puntos de medición disponibles'}
        </p>
        <ResponsiveSidebar>{editorial}</ResponsiveSidebar>
      </>
    )
  }

  return <MeasurementComparison rows={prepareMeasurementRows(instruments)} editorial={editorial} />
}
