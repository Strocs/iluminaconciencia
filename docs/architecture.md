# Arquitectura

El proyecto organiza el código por rutas y responsabilidades concretas. El punto de entrada es la página correspondiente y sus imports, sin una cadena obligatoria de capas.

[Volver al README](../README.md)

## Cómo se compone una pantalla

Una URL llega a su `page.tsx`. Next la coloca dentro de los `layout.tsx` de sus carpetas antecesoras. La página compone componentes y módulos; los componentes de servidor que consumen datos llaman al DAL cerca de donde los necesitan.

El DAL obtiene respuestas de la API y las valida con Zod. La presentación recibe datos ya preparados; no necesita conocer los nombres de campos originales ni repetir formatos de fecha.

## Archivos y nombres

| Nombre                                         | Significado                                                                                                       |
| ---------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| `page.tsx`                                     | Pantalla pública de un segmento de URL. Tiene un export default requerido por Next.                               |
| `layout.tsx`                                   | Estructura compartida que envuelve las páginas descendientes mediante `children`. Next la aplica automáticamente. |
| `route.ts`                                     | Endpoint HTTP con exports por método, como `POST`; no es una pantalla.                                            |
| `(site)`, `(home)`, `(proyecto)`               | Grupos organizativos. Los nombres entre paréntesis no agregan segmentos a la URL.                                 |
| `[slug]`, `[instrumento]`, `[punto]`           | Segmentos variables de una URL. Los valores se reciben en `params`.                                               |
| `_components/`                                 | Presentación local; no crea rutas públicas.                                                                       |
| `_features/`                                   | Módulos funcionales que reúnen composición, lógica y sus componentes internos.                                    |
| `_dal/`                                        | Acceso a datos y sus contratos.                                                                                   |
| `_hooks/`, `_utils/`, `_assets/`, `_sections/` | Hooks, utilidades, recursos y secciones locales, respectivamente.                                                 |
| `index.tsx`                                    | Archivo convencional de entrada/exportación de un módulo. No crea una URL.                                        |
| `@/`                                           | Alias a `app/`; por ejemplo, `@/_components/Button`.                                                              |

Una carpeta privada no es una barrera de seguridad: organiza código fuera del enrutamiento. Las credenciales siguen siendo exclusivas del servidor.

## Dónde colocar código

- **Una ruta lo usa:** junto a esa ruta.
- **Varias rutas lo usan:** en su ancestro común más cercano.
- **Pertenece a una funcionalidad:** mantener el módulo y su responsabilidad, sin repartirlo entre carpetas genéricas.

Por ejemplo, noticias tiene componentes en `app/(site)/noticias/_components/`, mientras `getNews()` vive en `app/_dal/news/` porque lo consumen portada, páginas interiores y módulos compartidos.

Los módulos compartidos no importan implementaciones privadas de una ruta. El código propio utiliza exports e imports nombrados; los exports default de páginas y layouts son la excepción del framework.

## Servidor y navegador

- Los componentes son **de servidor por defecto**. Pueden llamar al DAL sin enviar esa implementación al navegador.
- [`'use client'`](https://nextjs.org/docs/app/api-reference/directives/use-client) delimita los componentes con interacción, eventos y APIs como `window`; conviene mantener esa frontera cerca de la interacción.
- Que un componente cliente reciba contenido servidor mediante `children` no convierte ese contenido automáticamente en código cliente.
- Las consultas se realizan desde el componente servidor consumidor, no desde un wrapper creado solo para reenviar resultados.

El paso de props es válido; elevar consultas a páginas o layouts requiere una responsabilidad concreta que lo justifique.

## Layouts y wrappers actuales

`app/layout.tsx` configura el documento global, las fuentes y el fondo compartido. `StandardLayout`, en `app/_features/site-layout/`, compone la barra institucional, el navbar y ambos pies mediante `UserenaLayout` y `HeaderLayout`.

Los layouts de `(home)` y `(site)` aplican `StandardLayout`. El de `(site)` añade el `<main>`, sus márgenes internos y el adaptador de parámetros de URL para las páginas interiores. La home conserva su propio `<main>` en `app/(home)/page.tsx` y no hereda el layout de `(site)`. El módulo funcional del mapa se comparte desde `app/_features/map/`; la sección de portada permanece junto a su ruta.

`app/explorar/page.tsx` compone solo `HeaderLayout` y el mapa ampliado; no aplica `StandardLayout`, por lo que excluye la barra institucional y ambos pies. Todas las rutas conservan el mismo layout raíz y la navegación no exige recargar el documento.

El header, el pie y el `<main>` de las páginas normales ya forman parte de sus layouts, sin necesidad de repetirlos en cada página. Un layout nuevo debe aportar una estructura compartida concreta; un wrapper es opcional y solo se extrae cuando hay una responsabilidad o reutilización real.

Los ejemplos de creación y uso están en la [guía de rutas](guides/adding-routes.md).

## Estilos y datos

[Tailwind CSS](https://tailwindcss.com/docs/styling-with-utility-classes) define estilos mediante clases de utilidad en el marcado: `p-4` aplica padding y `md:flex` activa flex desde el breakpoint `md`. Los componentes propios utilizan estas utilidades; CSS Modules queda reservado para sobrescribir estilos de paquetes externos.

La función [`cn()`](../app/_utils/cn.ts) combina clases condicionales con `clsx` y resuelve conflictos entre utilidades de Tailwind con `tailwind-merge`, dando prioridad a la última clase incompatible. Por ejemplo, `cn('px-4', { 'px-6': true })` devuelve `'px-6'`. Las utilidades de un único consumidor permanecen junto a él.

Las consultas y los tiempos de caché se describen en [Datos y revalidación](guides/data-and-revalidation.md). El webhook y la extensión de endpoints tienen su propia [guía de la API](guides/api.md). Los archivos públicos del cielo conservan su atribución en `public/hero/CREDITS.txt` y `public/hero/source.json`.

## Ejemplo: añadir una aclaración sin gestionar el foco en la página

Para explicar un término sin salir de una página de contenido, [`InfoPopover`](../app/_components/InfoPopover.tsx) aporta el botón, el panel y la navegación por teclado. La página puede seguir siendo un componente de servidor: solo proporciona el término y su explicación.

```tsx
import { InfoPopover } from '@/_components/InfoPopover'

// Dentro del contenido de la página:
<InfoPopover trigger="Escala de Bortle" label="Qué mide la escala de Bortle">
  <p>Clasifica la oscuridad del cielo nocturno en nueve niveles.</p>
</InfoPopover>
```

**Recorrido con teclado:** `Tab` lleva el foco al botón «Escala de Bortle». Al abrirlo con `Enter`, el foco pasa al botón «Cerrar explicación». Desde el panel, `Escape` lo cierra y devuelve el foco a «Escala de Bortle»; el siguiente `Tab` continúa desde ese término, no desde el principio de la página. Editar la explicación no requiere añadir manejadores de teclado ni clases de foco.

## Cuándo aumenta el alcance de un cambio

- **Contenido y presentación.** Un título de página puede reutilizar `SectionHeading`. Para un destino de navegación corresponde un enlace; para una acción local, un botón. El layout interior ya aporta el `<main>`. Estas decisiones permiten publicar contenido sin definir un nuevo patrón visual o de interacción.
- **Mapa.** Añadir un campo a una ficha es distinto de cambiar qué instrumentos representan un mismo lugar. La segunda tarea cruza reglas geográficas de servidor y selección de marcadores en el navegador; el [módulo del mapa](../app/_features/map/README.md) describe ambas responsabilidades.
- **Portada.** Los mensajes se editan en el [catálogo de escenas](guides/extending-hero.md); coordinar una transición nueva requiere considerar también el desplazamiento y la experiencia con movimiento reducido.
- **Noticias.** Cambiar el nombre de un campo de la API afecta al esquema; aceptar un formato HTML nuevo en el cuerpo afecta al orden de lectura, la sanitización y la presentación de medios. Las [reglas del procesador](../app/%28site%29/noticias/%5Bslug%5D/_content/README.md) explican ese segundo recorrido.
