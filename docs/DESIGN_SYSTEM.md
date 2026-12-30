# Sistema de diseño de JavVerse

Guía para quien modifique la interfaz: dónde están los tokens, qué componentes existen, cómo se construye una página nueva y qué reglas de accesibilidad hay que mantener.

Dirección visual: oscura, minimalista, centrada en el vídeo y pensada primero para móvil. Pocos degradados, sombras y animaciones.

## 1. Dónde está cada cosa

| Archivo | Contenido |
| --- | --- |
| `assets/scss/_tokens.scss` | **Única fuente de tokens.** Variables Sass y su versión como propiedades CSS (`:root { --… }`). |
| `assets/scss/_bootstrap-theme.scss` | Pasa los tokens a las variables de Bootstrap y compila solo los módulos de Bootstrap que se usan. |
| `assets/scss/_base.scss` | Estilos globales: tipografía, foco visible, enlace "Skip to content", scrollbars, `prefers-reduced-motion`, iconos. |
| `assets/scss/_layout.scss` | Primitivas de maquetación: `.page`, `.page-section`, `.media-grid`, `.portrait-grid`, `.chip-list`. |
| `assets/scss/main.scss` | Punto de entrada; importa los anteriores en orden. |
| `components/ui/*` | Componentes base reutilizables (prefijo `Ui`). |
| `components/*` | Componentes de dominio: tarjetas, navbar, buscador, etc. |
| `dev/design-system.vue` | Catálogo visual en `/design-system`, **solo en `nuxi dev`** (no entra en el build de producción). |

Regla: los estilos de un componente van en su `<style scoped>` y usan `var(--…)`. No escribas colores, radios ni tiempos de transición literales; si falta un valor, añádelo como token en `_tokens.scss`.

## 2. Tokens

### Color (paleta Pink Plum)

| Token | Valor | Uso |
| --- | --- | --- |
| `--color-bg` | `#121016` | Fondo de la página |
| `--color-surface` | `#1E1924` | Inputs, chips, modales, menú móvil |
| `--color-surface-elevated` | `#2D2435` | Tarjetas, botón secundario, hover de navegación |
| `--color-surface-hover` / `--color-surface-elevated-hover` | mezcla / `#3D3047` | Hover de superficies |
| `--color-border` | `#3D3047` | Separadores y bordes decorativos |
| `--color-border-strong` | `#786B82` | Bordes de controles (inputs, selects, checkboxes) |
| `--color-primary` | `#EC4899` | Fondo de acciones principales, estado activo |
| `--color-primary-hover` | `#DB2777` | Hover de botones primarios, con `--color-on-primary-hover` (ver §3) |
| `--gradient-brand` | `#EC4899` → `#F9A8D4` | Solo logo y barra de carga |
| `--gradient-surface` | `#121016` → `#2D2435` | Solo aviso de edad |
| `--color-primary-light` | `#F9A8D4` | Color secundario: texto e iconos de acento, anillo de foco |
| `--color-primary-subtle` | primario al 16 % | Fondo de elementos activos (chips) |
| `--color-on-primary` / `--color-on-primary-hover` | `#121016` / `#FFFFFF` | Texto sobre primario y sobre rojo / sobre el hover del primario |
| `--color-text` | `#FDF2F8` | Texto principal |
| `--color-text-secondary` | `#A99BAE` | Texto secundario, metadatos |
| `--color-text-disabled` | `#786B82` | Deshabilitado, placeholders y etiquetas decorativas ("Ad") |
| `--color-success` / `warning` / `error` | `#22C55E` / `#F59E0B` / `#EF4444` | Estados; cada uno con su variante `*-subtle` para fondos |
| `--color-error-hover` | `#F87171` | Hover del botón de peligro |
| `--color-overlay` / `--color-scrim` | negro al 72 % / 80 % | Badges sobre imágenes / botones sobre imágenes |

### Tipografía

- **Inter Variable** auto-alojada (`@fontsource-variable/inter`); no se hace ninguna petición a Google Fonts.
- Tamaño base de 14 px (`--font-size-base`). Escala: `xs` 12, `sm` 13, `base` 14, `md` 16, `lg` 18, `xl` 20, `2xl` 24.
- Pesos: 400 / 500 / 600 / 700. Interlineados: `--line-height-tight` 1.25 y `--line-height-base` 1.5.

### Espaciado, radios y layout

- Espaciado en escala de 4 px: `--space-1` (4) … `--space-12` (48).
- Radios: `--radius-button` 8, `--radius-card` 10, `--radius-modal` 12, `--radius-sm`, `--radius-pill`.
- Layout:
  - `--navbar-height` 64px
  - `--content-max-width` 1600px
  - `--content-padding`: 16px, 24px desde 768px
  - `--grid-gap` 16px
  - `--cover-ratio` 800/538 (portadas) y `--player-ratio` 16/9 (reproductor)
  - `--control-height` 40px y `--control-height-sm` 32px

### Movimiento, sombras, foco y capas

- Movimiento: `--duration-fast` 150 ms y `--duration-base` 200 ms, con `--ease`. Anima solo `color`, `background-color`, `border-color`, `opacity` y `transform`.
- Una sola sombra, `--shadow-overlay`, para lo que flota (modal).
- Foco: `--focus-ring-color`, `--focus-ring-width`, `--focus-ring-offset`.
- Capas: `--z-navbar` 1030 y `--z-modal` 1055 (alineadas con Bootstrap).

### Integración con Bootstrap

Bootstrap se compila desde SCSS con las variables que salen de los tokens (`$primary`, fondos, bordes, radios, inputs y modal), con `$enable-dark-mode: false` y sin el anillo de foco propio de Bootstrap: el foco es global (ver §6).

Solo se importan los módulos que se usan: reboot, type, grid, forms, buttons, transitions, modal, utilities y helpers. Si un componente nuevo necesita otro módulo, añádelo en `_bootstrap-theme.scss`.

## 3. Decisiones de contraste (WCAG AA)

Medidas sobre los colores reales:

| Combinación | Ratio | Decisión |
| --- | --- | --- |
| `#121016` sobre `#EC4899` (botón primario) | 5.36 | ✅ Texto oscuro; en blanco sería 3.53. |
| `#FFFFFF` sobre `#DB2777` (hover del primario) | 4.60 | ✅ El texto pasa a blanco; en oscuro sería 4.11. |
| `#EC4899` como texto sobre `#2D2435` | 4.21 | ❌ El texto de acento usa `--color-primary-light` (`#F9A8D4`). |
| `#F9A8D4` sobre `#1E1924` / `#2D2435` (texto de acento) | 9.49 / 8.18 | ✅ |
| `#A99BAE` sobre `#121016` / `#2D2435` | 7.19 / 5.64 | ✅ Texto secundario. |
| `#3D3047` sobre `#121016` | 1.54 | ❌ Demasiado bajo para controles: los inputs usan `--color-border-strong` (3.8 sobre el fondo, 3.5 sobre la superficie). |
| `#121016` sobre `#EF4444` (peligro) | 5.02 | ✅ Hover `#F87171`: 6.8. |

`--color-text-disabled` (`#786B82`) solo se usa en elementos deshabilitados o decorativos, que WCAG excluye del requisito de contraste.

## 4. Componentes

### Base (`components/ui`, se usan como `<UiNombre>`)

| Componente | Para qué | Props principales |
| --- | --- | --- |
| `UiButton` | Toda acción con texto. Si recibe `to` renderiza `NuxtLink`, si recibe `href` un `<a>` y si no un `<button>`. | `variant` primary · secondary · ghost · danger; `size` sm · md · lg; `loading`, `disabled`, `block`; slots `icon` / `icon-end` |
| `UiIconButton` | Acción solo con icono. | `label` (**obligatorio**: se usa como `aria-label` y `title`), `variant` ghost · secondary · overlay, `size`, `to`, `pressed` |
| `UiInput` | Campo de texto con etiqueta asociada. | `v-model`, `label`, `hideLabel`, `hint`, `error` (añade `aria-invalid` y `aria-describedby`), slot `icon` |
| `UiSelect` | Orden o filtro de un listado. | `v-model`, `label` (solo para lectores de pantalla), `options` (`{ value, label }`), slot `icon` |
| `UiChip` | Categorías, idols, filtros. | `to`, `variant` neutral · accent, `size`, `active` |
| `UiSectionHeader` | Título de página o de sección, con enlace o acciones opcionales. | `title`, `subtitle`, `level` (1–3), `id`, `to` + `linkLabel`, slot `actions` |
| `UiCarousel` | Sección con título y tarjetas que se desplazan en horizontal (táctil, teclado o flechas). Muestra 1, 2 o 3 tarjetas según su ancho; con `compact`, para tarjetas pequeñas (`CardScene`), hasta 5. | `compact`, `items` (con `id`), `title`, `level`, `id`, `to` + `linkLabel`, slot por defecto `{ item, index }` |
| `UiPagination` | Paginación con enlaces reales. Se oculta si solo hay una página. | `page`, `lastPage`, `to(p)` → ruta, `window`, `label` |
| `UiSkeleton` | Estado de carga. | `variant` video · idol · text |
| `UiEmptyState` | Estado vacío o de error. | `title`, `description`, `tone` neutral · error (`role="alert"`), slots `icon` y por defecto (acciones) |
| `UiModal` | Modal de Bootstrap con trampa de foco y cierre con Esc. Se abre con `useModal().show(id)`. | `id`, `title`, `description`, `size`, slot `footer` |

### De dominio (`components`)

- **`MediaThumb`**: portada de vídeo, siempre entera (o retrato 3:4 recortado con `ratio="portrait"`), con carga diferida.
  - Si la imagen falla, también antes de la hidratación, la sustituye por un placeholder sintético.
  - `progress` (0 a 1) dibuja abajo la barra de lo ya visto. `CardScene` y `CardJav` la muestran siempre, con el porcentaje en texto para lectores de pantalla.
- **`PreviewClip`**: clip mudo sobre la portada de `CardScene` mientras el ratón está encima o se mantiene el dedo sobre la tarjeta, si el vídeo tiene `preview`. `CardJav`, la del carrusel destacado, muestra solo la portada.
  - `composables/useClipPreview.ts` decide cuándo: tras 300 ms con el ratón o 400 ms con el dedo quieto, y nunca con movimiento reducido, ahorro de datos o el aviso de edad pendiente. Antes no se descarga nada. Al soltar el dedo no se abre el vídeo, y en esas tarjetas la pulsación larga no abre el menú del enlace.
- **`CardScene`**: tarjeta de vídeo de los listados, con la imagen `poster`.
  - Un único enlace, con el código en un badge y el título limitado a 2 líneas.
  - El nivel del título se fija con `headingLevel`.
- **`CardJav`**: tarjeta destacada de la home (carrusel), con hasta 4 categorías. Pasa a horizontal con una *container query* (≥ 560 px de ancho propio).
- **`FavoriteButton`**: añade o quita un vídeo de favoritos. Es un icono sobre la portada en `CardScene` y `CardJav`, y un botón con texto (`text`) en `CardJavFull`.
  - El dibujo está solo en `FavoriteIcon`: un corazón en Jav4Free y una estrella en JavVerse.
  - La lista va en la cookie `favorites` (hasta 300 vídeos), que se usa con `useFavorites`. El servidor la renueva en cada visita, igual que `history` y `progress` (`plugins/keepCookies.client.ts`), porque Safari borra a los 7 días las que escribe el navegador.
- **`CardIdol`**: retrato 3:4 con las iniciales como placeholder.
- **`BunnyPlayer`**: reproductor de la página de vídeo.
  - Incrusta el reproductor de Bunny Stream en un iframe 16:9. Los controles, la calidad, los subtítulos y los anuncios se configuran en la librería de Bunny, no en el frontend.
  - Acepta en la columna `video` el enlace `/play/{library}/{video}` o el `/embed/…` (de `player.mediadelivery.net` o `iframe.mediadelivery.net`); `utils/bunnyEmbed.ts` lo convierte en la URL de embed.
  - Si el valor no es un enlace de Bunny válido, muestra el póster con "This video is not available right now."
  - Con un bloqueador de anuncios, el reproductor de Bunny no puede mostrar el suyo: `VideoIntro` lo muestra antes y, al terminar, saltarlo o fallar, carga el reproductor.
  - `startAt` es el segundo en que empieza y `restart()` vuelve al principio. Emite `time` (segundos, duración) mientras reproduce.
  - La página guarda esa posición con `useProgressTracker` en la cookie `progress` (un año, últimos 100 vídeos), que se lee con `useWatchProgress`. No cuenta lo visto por debajo de 30 s, ni los vídeos de menos de 2 min (podrían ser el anuncio); desde el 95 % el vídeo está terminado.
- **`CardJavFull`**: panel de detalles de la página de vídeo (código, título, fecha, categorías e idols).
- **`VideoGrid`**: rejilla de `CardScene`, o `UiEmptyState` si no hay elementos.
  - Usa `headingLevel` 2 (por defecto) cuando va justo bajo el `h1`, y 3 dentro de una sección con `h2`.
- **`Navbar`**, **`SearchBar`**, **`Footer`**, **`AppLogo`**: estructura de la web pública.
- **`SearchBar`** sugiere idols, categorías y vídeos al escribir (desde 2 caracteres, `/search/suggestions` de la API). Es un *combobox*: las flechas eligen, Enter busca lo escrito si no hay nada elegido y Esc cierra la lista.
- **`AgeGate`**: aviso de mayoría de edad. Cubre la página hasta que el visitante lo acepta (`composables/useAgeGate.ts`, cookie de un año); mientras tanto no se cargan ni los anuncios ni el reproductor. Googlebot, verificado por DNS (`server/middleware/googlebot.ts`), recibe la página sin el aviso y con el reproductor, pero sin anuncios y sin contar visitas. Sale en inglés o en chino (tradicional o simplificado) según el idioma del navegador (`utils/ageNotice.ts`). Una página lo evita con `definePageMeta({ ageGate: false })`, como las legales.
- **`LegalPage`**: título, fecha y estilos de las páginas de texto (`/terms`, `/privacy`, `/content-removal`, `/contact`).
- **`AdSlot`**: zona de anuncio con su tamaño reservado, para que la página no salte al cargar. Sus clases CSS se llaman `reserved-zone` a propósito: los bloqueadores ocultan `.ad-slot` y con ella se perdían la caja y la separación entre secciones.

Iconos: [Lucide](https://lucide.dev) importados uno a uno desde `@lucide/vue` (`import { Play } from '@lucide/vue'`). Tamaño 16–20 px. Los iconos decorativos no llevan etiqueta; los botones solo con icono usan `UiIconButton`.

## 5. Layouts y patrones de página

- **`layouts/default.vue`** (único layout): enlace "Skip to content", `Navbar` fija de 64 px, `<main id="main">` y `Footer`. La web no tiene cuentas de usuario; el historial se guarda en una cookie del navegador durante un año, con los últimos 100 vídeos (`composables/useHistory.ts`).
- **Breakpoints** (mobile-first, `min-width`): 576 px (datos del vídeo en dos columnas), 768 px (buscador en la barra y más padding) y 1024 px (navegación completa en la barra). Se comprueban las vistas a 375, 768 y 1440 px.
- **Rejillas**: usa `.media-grid` (vídeos) o `.portrait-grid` (idols); para destacados, `UiCarousel`. Las columnas salen solas con `auto-fill`/`auto-fit`; no uses las clases `col-*` para el contenido. La de idols tiene 2, 3, 4, 6 u 8 columnas, que dividen las 24 idols por página de la API (`listPerPageIdols`): si cambias una cosa, revisa la otra. Para una selección corta de 8 idols, añade `.portrait-grid--short`.

Esqueleto de una página pública nueva:

```vue
<template>
    <div class="page">
        <UiSectionHeader :level="1" title="Título" subtitle="Descripción breve." />
        <VideoGrid :items="items" empty-title="Nada por aquí todavía" />
        <UiPagination :page="page" :last-page="lastPage" :to="(p) => '/ruta/' + p" />
    </div>
</template>
```

### Orden y filtros

El orden y los filtros van en la query (`/javs?sort=release`, `/categories/Drama/1?idol=…`), y se cambian sin recargar:

- las rutas se construyen con las funciones de `utils/routes.ts`, que codifican los nombres;
- los valores de la query se leen con `queryOption` y `queryText` (`utils/listQuery.ts`), que admiten cualquier cosa;
- `/javs` combina filtros en la query: `category` (hasta 5, repetido), `idol` y `year`. La API devuelve con la lista las opciones que quedan y cuántos vídeos deja cada una. Con filtros la página no se indexa.
- `useListFetch(endpoint, () => query)` carga la lista, la vuelve a pedir cuando cambia la query y mantiene la anterior en pantalla mientras tanto.

### Buscadores

Cada página llama a `usePageSeo({ title, description, path, page, index })`, que pone el título, la descripción, la URL canónica y las etiquetas `og:`. Con `index: false` (búsquedas, historial, listados con filtros o vacíos) pide que no se indexe. `/sitemap.xml` (`server/routes/sitemap.xml.ts`) lista los vídeos, idols y categorías publicados.

### Estados

| Estado | Cómo |
| --- | --- |
| Cargando | Entre páginas, `NuxtLoadingIndicator` (barra de 2 px). Dentro de una página, `UiSkeleton`. |
| Vacío | `UiEmptyState`, con un título que dice qué falta y una acción si existe (p. ej. "Browse videos" en un historial vacío). |
| Error de carga | `throw loadFailedError()` (503). |
| No existe | `throw deadEndError()` (404). |
| Parámetros inválidos | `throw invalidParamsError()` (404). |

Los tres errores están en `utils/pageErrors.ts`, son `fatal` y los muestra `error.vue` con "Go to home" y "Try again".

## 6. Accesibilidad

- **Foco visible**: outline de 2 px en `--color-primary-light` con `:focus-visible`, global en `_base.scss`. No lo quites con `outline: none` salvo en contenedores que reciben foco por programa (`<main tabindex="-1">`).
- **Teclado**:
  - todo lo interactivo es un `<a>` o un `<button>` reales; no uses `div @click`;
  - el menú móvil y el buscador móvil se cierran con Esc y al cambiar de página;
  - los modales (`UiModal`) atrapan el foco y lo devuelven al cerrarse.
- **Nombres accesibles**:
  - los botones solo con icono usan `UiIconButton` (su `label` es obligatorio);
  - cada `<label>` tiene `for` apuntando a su input (lo hace `UiInput`).
- **Estructura**:
  - un `h1` por página, sin saltar niveles de encabezado;
  - landmarks: `header`, `nav`, `main`, `aside`, `footer`;
  - `aria-current="page"` en la navegación y la paginación.
- **Imágenes**: un `alt` descriptivo si aporta información; `alt=""` si el texto de al lado ya la describe (tarjetas).
- **Movimiento**: con `prefers-reduced-motion` se desactivan las transiciones.
- **Contraste**: revisa §3 antes de introducir un color nuevo.

## 7. Media de prueba (placeholders)

`utils/placeholderMedia.ts` genera imágenes sintéticas y no explícitas: SVG en data URI con un degradado abstracto y una etiqueta, sin peticiones de red. Se usan:

- como fallback automático cuando falla una imagen real;
- en el catálogo `/design-system`;
- en **modo placeholder**, activándolo en `.env`:

  ```
  NUXT_PUBLIC_PLACEHOLDER_MEDIA=true
  ```

  En este modo:
  - todas las miniaturas y el póster del reproductor son sintéticos;
  - no se carga el reproductor de Bunny;
  - los anuncios se sustituyen por su caja vacía.

  Útil para desarrollo, demos y capturas. Está desactivado por defecto y no afecta a producción.

## 8. Checklist antes de hacer merge de un cambio visual

1. ¿Solo usa tokens (`var(--…)`) y componentes `Ui*` existentes?
2. ¿Se ve bien a 375, 768 y 1440 px?
3. ¿Se puede usar entero con teclado y el foco se ve siempre?
4. ¿Tiene sus estados de carga, vacío y error?
5. ¿Pasa `npx nuxi build`?
