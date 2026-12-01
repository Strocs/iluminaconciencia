import { Suspense } from 'react'
import { SectionHeading } from '@/_components/SectionHeading'
import { Breadcrumbs } from '../../_components/Breadcrumbs'
import { LatestArticles } from '../../_features/sidebar/_components/LatestArticles'
import { LatestNews } from '../../_features/sidebar/_components/LatestNews'
import { ResponsiveSidebar } from '../../_features/sidebar/_components/ResponsiveSidebar'
import { MeasurementCatalog } from './_components/MeasurementCatalog'

export default function TablaDeDatosPage() {
  const editorial = (
    <>
      <Suspense fallback={null}>
        <LatestNews />
      </Suspense>
      <Suspense fallback={null}>
        <LatestArticles />
      </Suspense>
    </>
  )

  return (
    <div className="grid min-w-0 grid-cols-1 gap-5">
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
          subtitle="Red de monitoreo de calidad del cielo nocturno"
          className="max-w-6xl px-4 py-6 sm:px-6 sm:py-8"
        />
      </div>
      <div className="mx-auto grid w-full max-w-384 min-w-0 grid-cols-1 gap-8 px-4 sm:px-6 2xl:grid-cols-[minmax(0,1fr)_17rem]">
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
