# Sistema visual de IluminAconciencia

Registro del sistema vigente, no una propuesta de rediseño. La fuente de verdad de los tokens propios es `app/_styles/globals.css`. La [lámina de sistema](system.html) es autónoma, con un ancho de referencia de 1440 px; no carga recursos externos ni reproduce la lógica de los componentes React.

## Inventario declarado: 21 tokens

| Grupo | Cantidad | Fuente |
| --- | ---: | --- |
| Color | 16 (7 semánticos + 9 Bortle) | `app/_styles/globals.css` · `@theme` |
| Tipografía | 4 alias | `app/_styles/globals.css` · `@theme` |
| Movimiento | 1 | `app/_styles/globals.css` · `@theme` |
| Espaciado, radios, bordes y sombras | 0 propios | `app/_styles/globals.css` · `@theme`; los valores observados abajo son utilidades o reglas de componentes |

### Color

| Token | Valor exacto | Uso existente | Fuente |
| --- | --- | --- | --- |
| `--color-background` | `#0e0929` | Fondo de controles y paneles; texto sobre primario; separación del anillo de foco | `app/_styles/globals.css` |
| `--color-foreground` | `#fcf8ff` | Titulares, etiquetas y texto destacado | `app/_styles/globals.css` |
| `--color-primary` | `#f4bd63` | Dorado de acciones, enlaces, etiquetas destacadas y estados seleccionados | `app/_styles/globals.css` |
| `--color-text` | `rgb(252 248 255 / 80%)` | Texto de lectura y notas | `app/_styles/globals.css` |
| `--color-border` | `rgb(244 189 99 / 50%)` | Bordes de paneles y controles nativos, divisiones y filas | `app/_styles/globals.css` |
| `--color-accent` | `#ff5a3d` | Anillo de foco compartido y fondo de `Button important` al pasar el puntero | `app/_styles/globals.css` |
| `--color-accent-hover` | `#ff745c` | Token declarado; no es el color `hover` de `Button` | `app/_styles/globals.css` |
| `--color-bortle-1` | `#17112f` | Nivel Bortle 1 | `app/_styles/globals.css` |
| `--color-bortle-2` | `#66677d` | Nivel Bortle 2 | `app/_styles/globals.css` |
| `--color-bortle-3` | `#4a6abc` | Nivel Bortle 3 | `app/_styles/globals.css` |
| `--color-bortle-4` | `#55ad83` | Nivel Bortle 4 | `app/_styles/globals.css` |
| `--color-bortle-5` | `#dfc85c` | Nivel Bortle 5 | `app/_styles/globals.css` |
| `--color-bortle-6` | `#e99a4f` | Nivel Bortle 6 | `app/_styles/globals.css` |
| `--color-bortle-7` | `#d95c62` | Nivel Bortle 7 | `app/_styles/globals.css` |
| `--color-bortle-8` | `#f2edf5` | Nivel Bortle 8 | `app/_styles/globals.css` |
| `--color-bortle-9` | `#f2edf5` | Nivel Bortle 9 (mismo color que 8) | `app/_styles/globals.css` |

La escala representa oscuridad del cielo, no éxito, error ni estado del instrumento. Los niveles 8 y 9 no se distinguen por color; conservar el valor escrito. La lámina usa `background` como superficie de referencia; el fondo decorativo del sitio tiene su propia composición en `app/_components/Background.tsx` y no añade tokens al inventario.

### Tipografía

| Token | Declaración exacta | Fuente |
| --- | --- | --- |
| `--font-heading` | `var(--font-baskerville)` | `app/_styles/globals.css` |
| `--font-body` | `var(--font-ubuntu)` | `app/_styles/globals.css` |
| `--font-serif` | `var(--font-baskerville), Georgia, Cambria, 'Times New Roman', Times, serif` | `app/_styles/globals.css` |
| `--font-sans` | `var(--font-ubuntu), -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, 'Open Sans', 'Helvetica Neue', sans-serif` | `app/_styles/globals.css` |

Producción: `app/layout.tsx` carga Baskervville variable y Ubuntu Sans en pesos 200, 400, 600 y 800 mediante `next/font/google` (subconjunto latino). La lámina omite ambas fuentes de producción y usa solo la parte de sistema de `--font-serif` y `--font-sans` (las familias después del `var()`); el ancho de los glifos y los pesos disponibles pueden variar.

### Movimiento

| Token | Valor exacto | Fuente |
| --- | --- | --- |
| `--animate-map-loading` | `map-loading 1.2s linear infinite`; de `translateX(-100%)` a `translateX(200%)` | `app/_styles/globals.css` |

La lámina no reproduce la carga del mapa. La hoja global reduce a 0 s las transiciones de expansión del mapa con `prefers-reduced-motion`; los controles compartidos eliminan sus transiciones decorativas según sus propias clases `motion-reduce`.

## Tipografía aplicada

| Patrón | Valores observados | Fuente |
| --- | --- | --- |
| `SectionHeading`: antetítulo | Cuerpo 12/16 px, peso 300, mayúsculas, espaciado de letras 3 px, `primary` | `app/_components/SectionHeading.tsx` |
| `SectionHeading`: título | Serif, peso 800, espaciado de letras `0.025em`, `foreground`; 30 px con interlineado 1.25; desde `sm` (40 rem), 48/48 px | `app/_components/SectionHeading.tsx` |
| `SectionHeading`: subtítulo opcional | Cuerpo 16/26 px, peso 200, espaciado de letras `0.025em`, `foreground`; estrella dorada de 12 px | `app/_components/SectionHeading.tsx`, `app/_components/BrandStarIcon.tsx` |
| Contenido editorial | Cuerpo 16/26 px `text`, párrafos peso 200; título de sección serif 30 px/interlineado 1.25; subtítulo serif 20/28 px | `app/(site)/(proyecto)/_components/ProjectContent.tsx` |
| Interfaz densa | `text-sm` = 14/20 px para filtros, etiquetas de `Select` y tabla; nota del período dentro de la celda `text-xs` = 12/16 px; título de ayuda 14 px/interlineado normal y cuerpo de ayuda 14 px/interlineado 1.625 | `app/_components/Select.tsx`, `app/_components/InfoPopover.tsx`, `app/(site)/medicion/tabla-de-datos/_components/MeasurementFilters.tsx`, `app/(site)/medicion/tabla-de-datos/_components/MeasurementTable.tsx` |

## Espaciado, bordes y elevación aplicados

Son valores observados, no nuevos tokens. La rejilla de utilidades deriva de `--spacing: 0.25rem` del tema de Tailwind (`node_modules/tailwindcss/theme.css`); equivalencias en px con raíz de 16 px.

| Paso | Uso existente | Fuente |
| ---: | --- | --- |
| 4 px | Separación entre etiqueta y campo; `py-1` de botón pequeño | `app/(site)/medicion/tabla-de-datos/_components/MeasurementFilters.tsx`, `app/_components/Button.tsx` |
| 6 px | `gap-1.5` del botón pequeño; separación del desplegable y relleno de la lista | `app/_components/Button.tsx`, `app/_components/Select.tsx` |
| 8 px | `gap-2` de controles, `py-2` del botón mediano, separación entre etiqueta y `Select` | `app/_components/Button.tsx`, `app/_components/Select.tsx` |
| 10 px | `px-2.5` de una opción en la lista | `app/_components/Select.tsx` |
| 12 px | Relleno de celda y del grupo de filtros; `px-3` de los campos | `app/(site)/medicion/tabla-de-datos/_components/MeasurementTable.tsx`, `app/(site)/medicion/tabla-de-datos/_components/MeasurementFilters.tsx` |
| 16 px | Separación interna de `SectionHeading`, relleno horizontal de la ayuda y del botón pequeño | `app/_components/SectionHeading.tsx`, `app/_components/InfoPopover.tsx`, `app/_components/Button.tsx` |
| 20 px | Relleno horizontal del botón mediano | `app/_components/Button.tsx` |
| 24 px | Ritmo interno de las secciones editoriales | `app/(site)/(proyecto)/_components/ProjectContent.tsx` |
| 32 px | Separación entre columnas editoriales | `app/(site)/(proyecto)/_components/ProjectContent.tsx` |
| 40 px | Separación de bloques del contenido del proyecto | `app/(site)/(proyecto)/_components/ProjectContent.tsx` |
| 48 px | Relleno vertical de `SectionHeading`; separación de secciones del artículo | `app/_components/SectionHeading.tsx`, `app/(site)/(proyecto)/_components/ProjectContent.tsx` |

- **Bordes:** 1 px sólido (`border`/`border-b`); `border` semitransparente para campos, paneles y filas; `primary` para acciones `default`/`important`; `foreground` para `neutral`. Las líneas de `SectionHeading` son de 1 px y degradan de `border` a transparente; `Separator` usa `border/40` y una estrella de 24 px en `primary/40`. Fuentes: `app/_components/Button.tsx`, `app/_components/SectionHeading.tsx`, `app/_components/Separator.tsx`, `app/_components/Select.tsx`, `app/(site)/medicion/tabla-de-datos/_components/MeasurementFilters.tsx`, `app/(site)/medicion/tabla-de-datos/_components/MeasurementTable.tsx`.
- **Radios (4 reglas observadas):** 4 px en botón (`rounded`); 6 px en campo, grupo de filtros y opción (`rounded-md`); 8 px en panel de ayuda y lista del selector (`rounded-lg`); circular en el disparador independiente de ayuda (`rounded-full`). Fuentes: `app/_components/Button.tsx`, `app/_components/Select.tsx`, `app/_components/InfoPopover.tsx`, `app/(site)/medicion/tabla-de-datos/_components/MeasurementFilters.tsx`.
- **Sombras (2 reglas observadas):** `shadow-lg` de Tailwind en ayuda; `shadow-xl shadow-black/40` en lista de `Select`. No son elevaciones nuevas ni se aplican a las celdas. Fuentes: `app/_components/InfoPopover.tsx`, `app/_components/Select.tsx`, `node_modules/tailwindcss/theme.css`.

## Patrones reutilizables

- **`Button`** (`app/_components/Button.tsx`): `default` transparente con texto y borde `primary` → fondo `primary` y texto `background`; `important` con fondo y borde `primary` y texto `background` → fondo `accent` y texto `foreground`; `neutral` transparente con texto y borde `foreground` → fondo `foreground` y texto `background`. Los cambios indicados son de `hover` habilitado. Deshabilitado al 50% de opacidad, sin esos cambios. `sm`: 14/20 px, relleno 4 × 16 px (vertical × horizontal), separación interna 6 px; `md`: cuerpo de 16 px por defecto, 8 × 20 px, separación 8 px. El enlace añade una flecha; la acción usa botón nativo. Foco visible: anillo `accent` de 2 px con 2 px de separación `background`; el estado activo reduce a 95% salvo con movimiento reducido.
- **`Select` compartido** (`app/_components/Select.tsx`; variante transparente en `app/_features/map/components/FilterPanel.tsx`): etiqueta visible en `foreground`, separada 8 px del disparador. Disparador de ancho completo derivado de `Button sm`, mínimo 36 px de alto, relleno horizontal 12 px, peso 600, chevrón de 16 px y el mismo foco. En `default`, el fondo cerrado es `background`, abierto es `primary` con texto `background`; `transparent` conserva el fondo transparente. El chevrón gira al abrir; sin selección se muestra «—» y sin opciones se deshabilita. Lista en `background`, borde `border`, radio 8 px; separación de 6 px respecto del disparador y 8 px respecto del viewport, ancho de referencia mínimo de 224 px salvo falta de espacio y tope de altura de 320 px. Opciones de al menos 36 px, relleno 6 × 10 px, radio 6 px: seleccionada en dorado con marca y peso 600, activa con `primary/60` en borde y `primary/10` en fondo; `hover` con `primary/10`. El foco permanece en el disparador; flechas, Inicio/Fin, Enter/Espacio, Escape y búsqueda por escritura son parte del componente real. La lámina solo muestra sus estados.
- **Campos nativos vigentes en la tabla** (`app/(site)/medicion/tabla-de-datos/_components/MeasurementFilters.tsx`): `fieldset` con leyenda dorada y etiquetas visibles; búsqueda y `select` nativo en `background` con texto `foreground`, borde `border`, radio 6 px y relleno 8 × 12 px. Separación etiqueta–campo de 4 px, entre filtros de 12 px; «Sin filtro» es la opción inicial. «Limpiar filtros» usa texto `primary` y borde `border` que pasa a `primary` con `hover`. No aplican el anillo de `Button`: no tienen una regla propia de foco y conservan el indicador nativo. El `Select` compartido no es el control actual de esta tabla.
- **Casilla y densidad de datos** (`app/(site)/medicion/tabla-de-datos/_components/MeasurementTable.tsx`): la casilla nativa mide 16 px con `accent-primary`; etiqueta con altura mínima de 36 px y separación de 8 px; sin anillo propio. Cabeceras doradas, celdas a 14/20 px con 12 px de relleno y borde inferior `border`. La región desplazable, cuando recibe foco, usa contorno `primary` de 2 px; el control de orden conserva su contorno con desplazamiento interior de 2 px. Los enlaces de detalle son dorados y subrayados.
- **`InfoPopover`** (`app/_components/InfoPopover.tsx`): interrogación textual en disparador circular de 20 px (`sm`, texto 14 px) o 32 px (`md`, texto 16 px), o superíndice dorado dentro de texto. Disparador con el mismo anillo que `Button`; variantes independiente sin borde o con borde `border`. El panel tiene fondo `background`, borde `border`, radio 8 px, ancho 304 px limitado al viewport, alto máximo 288 px, encabezado `foreground`, cuerpo `text` y relleno horizontal 16 px; botón de cierre de 28 px. Cierre con contorno `accent` de 2 px y separación de 2 px; región de lectura con contorno `accent` de 2 px hacia dentro. Los tiempos y dimensiones de variantes en otras láminas no pasan a ser tokens del sistema.
