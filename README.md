# IluminAconciencia

Frontend del proyecto de monitoreo y divulgación de contaminación lumínica de la Región de Coquimbo. Usa Next.js App Router, React, TypeScript y Tailwind CSS. Consulta una API externa para noticias y artículos.

## Levantar el proyecto

### Requisitos

- Node.js compatible con la versión de Next.js fijada en [`package.json`](package.json); se recomienda Node.js 24 LTS.
- **pnpm (recomendado)**, npm o Bun como gestor de paquetes. El proyecto declara `pnpm@12.8.1` en `package.json`; si se utiliza otro gestor o versión, se recomienda actualizar el campo `packageManager` para reflejarlo.
- Acceso a la API durante el desarrollo y el build.

### Instalación y entorno

Una vez clonado el repositorio, la instalación de dependencias con el gestor elegido:

```bash
pnpm install
# Alternativas: npm install / bun install
```

La configuración de entorno toma `.env.example` como referencia para `.env.local`, con las variables necesarias para el entorno:

```dotenv
API_BASE_URL=https://iluminaconciencia.userena.digital/api/v1/
```

### Servidor de desarrollo

```bash
pnpm dev
# Alternativas: npm run dev / bun run dev
```

El log indica la dirección del servidor, normalmente en el puerto 3000.

## Comandos habituales

Los siguientes scripts están definidos en `package.json` y pueden ejecutarse con `pnpm <script>`, `npm run <script>` o `bun run <script>`.

| Script      | Uso                                                                     |
| ----------- | ----------------------------------------------------------------------- |
| `dev`       | Desarrollo con recarga automática.                                      |
| `build`     | Compilación y prerenderizado para producción; requiere acceso a la API. |
| `start`     | Servidor de producción a partir del build.                              |
| `lint`      | Análisis estático de código con ESLint.                                 |
| `typecheck` | Comprobación de tipos con TypeScript.                                   |
| `format`    | Formato del proyecto con Prettier.                                      |

## Arquitectura en breve

Todo el código de la aplicación vive en `app/`. Las rutas componen la pantalla; los módulos cercanos reúnen su presentación, lógica y acceso a datos. Los componentes se ejecutan en el servidor por defecto; las partes que necesitan interacción o APIs del navegador se marcan con [`'use client'`](https://nextjs.org/docs/app/api-reference/directives/use-client).

| Ubicación          | Responsabilidad                                                                                         |
| ------------------ | ------------------------------------------------------------------------------------------------------- |
| `app/layout.tsx`   | Documento global, fuentes y fondo compartido.                                              |
| `app/(home)/`      | Portada y sus secciones, con composición institucional.                                                                                |
| `app/(site)/`      | Páginas interiores con un layout compartido que define el contenedor principal y sus márgenes internos. |
| `app/explorar/`    | Mapa ampliado con navbar, sin barra institucional ni pies.                                             |
| `app/_features/`   | Módulos funcionales compartidos, como mapa, navegación y composición institucional.                                              |
| `app/_components/` | Elementos de presentación reutilizables.                                                                |
| `app/_dal/`        | Consultas y validación de datos compartidos.                                                            |
| `app/api/`         | Endpoints HTTP propios de Next.js.                                                                      |
| `public/`          | Recursos estáticos públicos.                                                                            |

Los paréntesis agrupan rutas sin aparecer en la URL y el prefijo `_` identifica carpetas privadas de implementación. Más detalles en [Arquitectura](docs/architecture.md).

## Mantenimiento por tarea

| Cambio | Punto de entrada | Alcance habitual |
| --- | --- | --- |
| Publicar una página de contenido | [Página de créditos cartográficos](app/%28site%29/creditos-cartograficos/page.tsx) · [Crear una ruta](docs/guides/adding-routes.md) | La carpeta define la URL, sin registro equivalente a `urls.py`. Una página estática no necesita consulta ni estado de React. |
| Incluir una ruta en el menú | [`navigationItems`](app/_features/navigation/navigation.ts) | El mismo catálogo alimenta encabezado y pie. Crear la ruta no la incorpora al menú. |
| Editar texto de portada | [Escenas del hero](docs/guides/extending-hero.md) | Los textos y destinos se configuran como datos; cambiar la secuencia de animación tiene un alcance distinto. |
| Cambiar un endpoint del backend o su respuesta | [Consulta de artículos](app/_dal/articles/getArticles.ts) · [Esquema](app/_dal/articles/schemas/articles.ts) | La consulta define URL y caché. El esquema valida el JSON y lo adapta al modelo que recibe la pantalla. Si ese modelo no cambia, los componentes no necesitan conocer el nuevo contrato remoto. |
| Incorporar un campo a las mediciones | [De la API a la tabla](docs/guides/data-and-revalidation.md#de-la-api-a-una-columna) | Seguir un campo desde el catálogo y distinguir su valor de la etiqueta visible. |
| Cambiar un endpoint del frontend o investigar contenido desactualizado | [Contrato HTTP y diagnóstico operativo](docs/guides/api.md) | `route.ts` recibe peticiones HTTP; es independiente de las páginas y de las vistas del backend. |

## Guías

- [Crear rutas y componer contenido con layouts y wrappers](docs/guides/adding-routes.md).
- [Editar o agregar escenas del hero](docs/guides/extending-hero.md).
- [Editar metadata global y de páginas internas](docs/guides/editing-metadata.md).
- [Consultar datos, usar caché y revalidar por tags](docs/guides/data-and-revalidation.md).
- [Usar y extender la API: contrato, tags, respuestas y diagnóstico](docs/guides/api.md).

## Problemas frecuentes

- **`API_BASE_URL is required`:** configuración de `.env.local` y disponibilidad de la variable en build y runtime.
- **Errores de API o build:** conectividad, URL base y respuesta del backend. Noticias y artículos validan las respuestas; los errores no se reemplazan por datos ficticios.
- **Contenido desactualizado tras cambios en el backend:** la política de caché y los mecanismos de invalidación se describen en la [guía de datos](docs/guides/data-and-revalidation.md).
