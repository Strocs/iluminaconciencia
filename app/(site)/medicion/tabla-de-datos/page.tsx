import { Suspense } from 'react'
import { SectionHeading } from '@/_components/SectionHeading'
import { Breadcrumbs } from '../../_components/Breadcrumbs'
import { LatestArticles } from '../../_features/sidebar/_components/LatestArticles'
import { LatestNews } from '../../_features/sidebar/_components/LatestNews'
import { ResponsiveSidebar } from '../../_features/sidebar/_components/ResponsiveSidebar'
import { MeasurementCatalog } from './_components/MeasurementCatalog'

export default function TablaDeDatosPage() {
  const editorial = (
    <Suspense fallback={null}>
      <LatestNews />
      <LatestArticles />
    </Suspense>
  )

  return (
    <div className="grid grid-cols-1 gap-10">
      <div className="min-w-0">
        <Breadcrumbs
          items={[
            { label: 'Inicio', href: '/' },
            { label: 'Medición', href: '/medicion' },
            { label: 'Tabla de datos' }
          ]}
        />
        <SectionHeading
          as="h1"
          eyebrow="MEDICIÓN"
          title="Tabla de datos"
          subtitle="Puntos disponibles en la red de monitoreo."
        />
      </div>
      <div className="container mx-auto grid grid-cols-[minmax(0,1fr)] gap-8 2xl:grid-cols-[minmax(0,1fr)_17rem]">
        <Suspense
          fallback={
            <>
              <p className="text-text">Cargando puntos de medición…</p>
              <ResponsiveSidebar>{editorial}</ResponsiveSidebar>
            </>
          }
        >
          <MeasurementCatalog editorial={editorial} />
        </Suspense>
      </div>
    </div>
  )
}
