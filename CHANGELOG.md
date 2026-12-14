# Changelog

## 2026-12-14

### Added
- **Logos de KINGS CARDSAPP** (CVC-76): isologo, isotipo, logotipo e imagotipo en SVG optimizado, en versión Light y Dark, en `public/brand/`. `BrandLogo` ahora recibe la `variant` y elige la versión según el tema. Nuevo token `--color-logo-tile`.

### Changed
- El encabezado muestra el isotipo en un recuadro oscuro junto al texto KINGS CARDSAPP, la carta destacada de Inicio usa el isotipo en lugar de la corona y el login muestra el isologo en lugar de la corona y el nombre (CVC-76).

## 2026-12-10

### Changed
- **Docs con el nombre KINGS CARDSAPP** (CVC-78): `AGENTS.md`, el título de `docs/PROJECT_PLAN.md` y un punto nuevo en la plantilla de PR para revisar cómo se escribe la marca. `docs/AGENT_REFERENCE.md` aclara qué nombres externos (Jira, GitHub, Confluence, Figma) siguen con el nombre anterior hasta que se renombren a mano. Las entradas viejas del CHANGELOG no se reescriben.

## 2026-12-09

### Added
- **Build, preview y despliegue de Nuxt documentados** (CVC-74): `docs/RUNBOOKS.md` §8 explica `npm run build`, `npm run preview` (`localhost:3000`), cómo correr el build en producción y compara 4 opciones de hosting (Cloudflare Workers, Vercel, Netlify y servidor Node) con sus límites del plan gratis, sin decidir todavía. El README suma la sección de build y variables de entorno.
- Variable `NUXT_PUBLIC_API_BASE` en `.env.example` y `runtimeConfig.public.apiBase` en `nuxt.config.ts`, lista para la API del backend (Fase 2) (CVC-74).
- **Tests de la migración a Nuxt** (CVC-73):
  - `e2e/migration.spec.ts`: páginas públicas en los 6 idiomas sin errores de consola ni de hidratación (también con sesión, marcas y cookies guardadas), privadas en modo SPA con `noindex` en cada idioma, Mercado traducido desde el servidor con links en su idioma, sin scroll horizontal en ninguna página ni idioma, e /Inicio en 1440×760 sin scrollbar vertical en Light y Dark.
  - Unit tests de `usePreferenceCookie` y de las reglas de rutas privadas.
- **SSR por ruta y SEO base** (CVC-72):
  - Las páginas públicas (`/`, `/mercado`, `/checklists`, `/cards/...`) llegan con el contenido en el HTML (SSR). Las privadas (`/coleccion`, `/radar`, `/comparar`, en los 6 idiomas) siguen en modo SPA y llevan `noindex`.
  - Cada página tiene título (`<página> · KINGS CARDSAPP`), descripción, Open Graph y Twitter en su idioma (`usePageSeo`).
  - `/sitemap.xml` con todas las páginas públicas y cartas en los 6 idiomas (`@nuxtjs/sitemap`) y `/robots.txt` (`@nuxtjs/robots`). Nueva variable `NUXT_SITE_URL` en `.env.example`.
  - Página de error traducida (404 y genérico). Una carta inexistente responde 404.
  - Datos estructurados `WebSite` (JSON-LD) en Inicio.
  - Tests: `e2e/seo.spec.ts` (HTML sin JavaScript, privadas, sitemap, robots, 404, JSON-LD), unit de `usePageSeo` y del store de Checklists.
- E2E de marca (`e2e/brand.spec.ts`): título de la pestaña, encabezado sin el nombre anterior y sin scroll horizontal a 390 y 360 px. Test unitario que revisa que los 6 diccionarios usen KINGS CARDSAPP (CVC-75).
- **URLs por idioma** con `@nuxtjs/i18n` (CVC-71):
  - El español queda sin prefijo (`/mercado`) y los otros 5 idiomas llevan el suyo (`/en/mercado`, `/ja/mercado`). Cada idioma tiene su propia URL que se puede compartir y que los buscadores pueden indexar.
  - El selector de idioma lleva a la misma página en el idioma elegido y lo recuerda en la cookie `cvc-locale`. Al volver a entrar por `/`, se abre la portada en ese idioma.
  - Cada página publica `<html lang>` y los `<link hreflang>` hacia sus versiones en los 6 idiomas.
  - Los diccionarios se cargan solo cuando se usa ese idioma.
  - Nuevos E2E de idioma: cambio a English, `/ja/mercado` abierto directo, portada recordada y `hreflang`.
- `.env.example` con `NUXT_PUBLIC_I18N_BASE_URL` (URL pública para los `hreflang`) (CVC-71).

### Removed
- Restos de la etapa Vite: la entrada `dist` del `.gitignore` (el build de Nuxt va a `.output/`). `vite` y `@vitejs/plugin-vue` se mantienen porque los usan Nuxt y Vitest (CVC-74).

### Changed
- Docs (`README.md`, `AGENTS.md`, `docs/AGENT_REFERENCE.md`) actualizados con la estructura y los comandos de Nuxt: componentes de layout actuales, `app/utils/`, links con `NuxtLinkLocale` y archivos de configuración (CVC-74).
- Las rutas privadas y sus reglas por idioma pasan de `nuxt.config.ts` a `app/utils/routeRules.ts` (`PRIVATE_PATHS`), para poder probarlas (CVC-73).
- **Node `22.22.3`** (antes `22.22.2`): lo piden `@nuxtjs/sitemap` 9 y `@nuxtjs/robots` 7. Actualizar con `nvm install 22.22.3` y `nvm use 22.22.3` (CVC-72).
- El set y el filtro elegidos en Checklists se guardan en cookies (antes en localStorage), así el servidor ya los pinta; cada navegador vuelve una vez al set por defecto. Las marcas "La tengo" siguen en localStorage y se aplican al terminar la hidratación (CVC-72).
- Los E2E esperan a que termine la hidratación antes de interactuar (`e2e/fixtures.ts`) (CVC-72).
- **Nombre nuevo: KINGS CARDSAPP** (CVC-75):
  - Reemplaza a Card Value en el encabezado, el login, el título del buscador (6 idiomas), el título y la descripción del sitio, el nombre del paquete (`kings-cardsapp`) y el título del README.
  - En móvil el texto del encabezado es un poco más chico (`text-xs`, espaciado `0.12em`) para que el botón de ingresar no quede cortado; en tablet y escritorio no cambia.
  - Los logos nuevos llegan en CVC-76.
- Los links internos usan `NuxtLinkLocale` y la navegación principal calcula la sección activa con el prefijo del idioma (`useSectionLink`). `<html lang>` pasa de `es` a `es-ES` (y equivalentes). Las 42 capturas contra CVC-70 dan cero píxeles de diferencia (CVC-71).
- `.gitignore` ignora `.env` y `.env.*` (antes solo `.env*.local`), salvo `.env.example` (CVC-71).
- **Estado compatible con SSR**, sin cambios visuales (CVC-70):
  - Tema, idioma, moneda y layouts de Mercado y Mi Colección se guardan en cookies (`useCookie`), así el servidor pinta lo mismo que el navegador. Al cambiar de localStorage a cookies, cada navegador vuelve una vez a los valores por defecto.
  - Sesión, colección, checklists, alertas y widgets siguen en localStorage, pero solo se leen en el navegador (`useClientStorage`) y no se pisan con el estado del servidor (`skipHydrate`).
  - La clase `dark` y el idioma de `<html>` se aplican con `useHead`. El buscador de portada lee `matchMedia` al montarse y la cuenta regresiva toma la hora al montarse.
  - Vitest: reemplazo mínimo de `#app` (`useCookie`, `useHead`) y limpieza de cookies entre tests.
  - Probado con `ssr: true` temporal: las 7 páginas responden 200 sin errores y con la cookie de tema oscuro el HTML ya llega con `class="dark"`. Las 42 capturas contra CVC-69 dan cero píxeles de diferencia.
- **Migración a Nuxt 4 en modo SPA** (`ssr: false`), sin cambios visuales (CVC-69):
  - `src/` pasa a `app/` y las vistas pasan a `app/pages/` (una ruta por archivo) con las mismas URLs y los mismos nombres de ruta.
  - `App.vue` pasa a `app/layouts/default.vue`, y `nuxt.config.ts` reemplaza a `index.html`, `vite.config.ts` y `main.ts`, con el mismo `head` y el puerto 5173.
  - Nuevos scripts: `nuxt dev`, `nuxt build`, `nuxt preview`, `nuxt typecheck` y `postinstall: nuxt prepare`. El build queda en `.output/`.
  - Las 42 capturas comparadas contra `main` (7 pantallas en 1440, 768 y 390, en Light y Dark) dan cero píxeles de diferencia, e Inicio sigue sin scroll en 1440×760.
- Dependencias: se suman `nuxt`, `@pinia/nuxt` y `@nuxtjs/tailwindcss` (Tailwind sigue en v3). Se alinean con Nuxt `vue-router` 5, `vite` 8, `@vitejs/plugin-vue` 6 y TypeScript 6. Se quitan `autoprefixer` y `postcss`, que ahora vienen con Nuxt, y se agrega un override de `tar` para dejar `npm audit` en 0 vulnerabilidades (CVC-69).
- Vitest usa su propia config (plugin Vue y alias `@/` → `app/`), y los E2E de Playwright corren sobre el build de Nuxt (`node .output/server/index.mjs`) (CVC-69).

### Fixed
- Con sesión guardada, el menú de cuenta ya no difiere entre servidor y navegador: muestra "Ingresar" hasta montarse y después el avatar (CVC-72).
- **Botones de ícono aplastados en móvil y tablet** (CVC-75): las clases `max-md:` y `max-lg:` (desde CVC-42) nunca se generaban, porque Tailwind las desactiva cuando hay pantallas `raw` (`short`, `tiny`). Se reescribieron con la clase de móvil sin prefijo más `md:`/`lg:`. Ahora Buscar, Idioma y moneda e Ingresar del encabezado miden 36×36 y la cámara y la flecha de la barra de Inicio 40×40, todos redondos. En escritorio no cambia. En móvil, el espacio entre los botones del encabezado pasa de 8 a 6 px para que entren a 360 px. Nuevo E2E que verifica que sean redondos.
- El E2E del Comparador espera a que aparezcan las columnas antes de contarlas, en vez de contarlas apenas termina de cargar la página (CVC-71).
- Se ajustan 3 archivos para la regla estricta de TypeScript que trae Nuxt (`noUncheckedIndexedAccess`): fechas del gráfico del Comparador, reparto de lotes y set por defecto de Checklists (CVC-69).

## 2026-12-08

### Added
- **Login y Registro** en un modal (`AuthModal`): corona y "Card Value Collection" arriba, pestañas Ingresar / Crear cuenta, Google, Outlook y Email + contraseña (validación de email y mínimo 8 caracteres) y "Continuar como Invitado". El acceso es simulado en FE, sin guardar la contraseña, y queda listo para conectar OAuth / JWT en F2.B1 (CVC-43).
- **Modo Invitado** por defecto (`useAuthStore`): se navega todo sin cuenta y se ve la colección y el dashboard de ejemplo; agregar, editar o borrar en Mi Colección, crear o borrar alertas del Radar y agregar o quitar widgets abre el aviso de inicio de sesión y, al ingresar, la acción continúa sola (`requireAuth`). La sesión se guarda en localStorage (CVC-43).
- Header: botón **"Ingresar"** (solo ícono en móvil) y, con sesión, avatar con iniciales y menú con nombre, email y "Cerrar sesión"; toasts al iniciar y cerrar sesión (`AccountMenu`) (CVC-43).
- **6 monedas** (USD, EUR, ARS, BRL, JPY, CNY) con tasas mock (`src/data/exchangeRates.ts`) y composable `useMoney`: todos los precios se guardan en USD y se muestran en la moneda elegida (JPY sin decimales); los montos de los formularios se escriben en la moneda elegida (CVC-41).
- **6 idiomas**: se suman Português (`pt`), 日本語 (`ja`) y 中文 (`zh`) a ES/EN/FR; la lista vive en `src/i18n/locales.ts` (CVC-41).
- **Toasts globales** arriba a la derecha (máx. 3s) con `useToastStore` y `BaseToastContainer`, y tokens de estado `success` / `warning` / `error` / `info` en Light y Dark (CVC-41).
- Mi Colección: botón "+ Agregar" con pestañas **Guía de Mercado** (vincula la carta a la planilla maestra de precios), **Por Fotos (IA)** (varias fotos, 1 ítem por foto con reconocimiento simulado y lista editable) y **Manual** (CVC-41).
- Fecha de compra con "Fue hoy" marcado por defecto y engranaje para elegir otro día (`PurchaseDateField`) (CVC-41).
- **"¿Fue un lote?"** al agregar (cartas del catálogo), al editar (ítems de la colección) y en "Editar (N)": el precio total se reparte en proporción al valor actual de cada carta, se muestra el costo nuevo de cada una antes de confirmar y se pisa automáticamente; los ítems llevan el badge "Lote" (`lotId`, `splitLot`) (CVC-41).
- Selección masiva con checkbox por fila y "Seleccionar todo", acciones **Editar (N)** (mismo precio y/o fecha para todas, campos vacíos no cambian) y **Eliminar (N)**, ambas con confirmación; botón "Eliminar" en cada fila con modal de confirmación (`BaseConfirmDialog`) (CVC-41).
- Detalle de Carta: "+ Agregar a Mi Colección" abre el formulario con la carta precargada y "Seguir en Radar" abre un mini-formulario con el precio objetivo; ambos confirman con un toast (CVC-41).
- Ficha de caja sellada: sección **Checklist de la caja** (cantidad de cartas, paralelas/autos, cuántas tenés y vista previa) con acceso a la checklist completa en `/checklists?set=<id>`. La Hobby Box 2023-24 se vincula a la nueva checklist mock Topps Chrome UEFA 2023-24 (`checklistSetId`) (CVC-41).
- `BaseDropdown`: desplegable propio (fondo opaco, ✓ en la opción elegida, teclado y cierre al tocar afuera) que reemplaza todos los `<select>` nativos; las opciones pueden llevar un texto secundario (`hint`) (CVC-42).
- `BaseMoneyInput`: campo de monto con el código de la moneda elegida dentro del input, usado en todos los formularios de precio (CVC-42).
- Navbar de dos niveles con barra de color superior, menú lateral en tablet (`NavDrawer`), menú de Preferencias (moneda e idioma) debajo de `lg` y pulso de mercado **LIVE** con desplazamiento continuo que se pausa al pasar el mouse (CVC-42).
- Favicon propio (corona) y título "Card Value Collection" en la pestaña (CVC-42).
- Mercado: galería estilo marketplace como vista por defecto, con preview recortado de la foto, título en 2 líneas, precio, tendencia y liquidez, de 2 a 6 columnas (CVC-42).
- Detalle de carta: botón para ver la foto ampliada a pantalla completa (CVC-42).
- Gráficos estilo bolsa (`BaseChartFrame` + `useChartScale`): ejes X/Y con valores redondos en la moneda elegida, grilla punteada y tooltip con el valor exacto; barras en Detalle (con % vs el punto anterior) y líneas en % en el Comparador (con precio entre paréntesis) (CVC-42).
- Detalle de carta: carrusel de paneles (`BasePanelCarousel`) con flechas y puntos; el botón "+" fija el panel actual debajo y "×" lo devuelve al carrusel (CVC-42).
- Mi Colección: vista galería (por defecto) con el mismo formato que Mercado, casilla de selección, costo, ROI y acciones de editar/borrar; botón Galería/Tabla que se recuerda aparte del Mercado (`collectionLayout`) (CVC-42).
- Checklists: selector "Colección oficial a consultar" que muestra la cantidad de cromos y el % completado de cada set (`progressFor`) (CVC-42).
- Checklists: cada cromo lleva a su ficha con "Ver en Mercado" si está en el catálogo (`marketSet` en el set + `marketCardId`) o abre el Buscador Universal con el jugador ("Buscar en Mercado") (CVC-42).
- Radar → **Dashboard** ("RADAR · DASHBOARD"): botón "+ Agregar widget" y tarjeta punteada con un catálogo de 4 widgets (Alertas de Precio Objetivo, Subastas Activas, **Mi Watchlist · Variación 7d** y **Resumen de Mi Colección**); cada widget se quita con "×" y la elección se guarda en localStorage (`useDashboardStore`, `changeOverDays`) (CVC-42).
- Comparador 50/50: panel "Piezas a comparar" con filtro Todas / Mi Colección / Guía de Mercado, buscador que suma la carta al primer lugar libre y las **3 cartas lado a lado** en columnas compactas (entran a 390px) con "×" y badge "En colección" / "Mercado"; a la derecha, carrusel de gráficos (evolución %, último precio y liquidez 30d) (CVC-42).
- **Unit tests con Vitest + Vue Test Utils + jsdom** (`npm run test`): 82 tests en 22 archivos `*.spec.ts` junto al código. Cubren los formatters, la moneda, el historial de precios, la escala de los gráficos, la búsqueda y la paridad de claves de los 6 idiomas. También los stores de preferencias, mercado, colección, radar, sesión, toasts, dashboard y checklists, y los componentes `Base*`. El setup común (`src/test/setup.ts`) reinicia Pinia y localStorage antes de cada test (CVC-46).
- **E2E con Playwright** (`npm run test:e2e`): 19 flujos en escritorio (1440px) y móvil (390px) contra el build de producción. Prueban que cada vista cargue sin scroll horizontal, el Buscador Universal, Mercado → Detalle (Tabla/Galería y zoom), Checklists ("La tengo" y "Ver en Mercado"), el Comparador y Login/Invitado (validación de email, crear cuenta, cerrar sesión y aviso de login al guardar en Colección y Radar) (CVC-46).
- **CI:** el job `Typecheck & Build` corre también `npm run test`. Un nuevo job `E2E (Playwright)` corre la suite E2E y, si falla, guarda el reporte 7 días. Las ramas `test/CVC-<N>-...` pasan la validación de nombre; el workflow declara `permissions: contents: read` (alerta CodeQL "Workflow does not contain permissions") (CVC-46).
- `npm overrides` de `glob` y `minimatch` para dejar `npm audit` en 0 vulnerabilidades tras sumar las dependencias de testing (CVC-46).
- Regla permanente **Design-First Gate** en `AGENTS.md`, `docs/RUNBOOKS.md` y `docs/PROJECT_PLAN.md`: los cambios visuales del FE se diseñan y aprueban primero en Figma (Facundo o Franco) y todo ticket FE incluye links `node-id` de Figma.
- Figma maestro actualizado y aprobado: páginas Desktop 1440, Mobile 390 y nueva `04 · Tablet App (768px)`, todas las pantallas en Light y Dark Gold, overlays y prototipo clickeable.

### Changed
- **Bloque F1.B4 aprobado** (`CVC-68`): el frontend migrará a Nuxt 4 (SSR en páginas públicas, SPA en privadas, URLs por idioma y SEO) y la marca pasa a **KINGS CARDSAPP**. Fastify sigue como API y los contratos compartidos van en `contracts/`. Se crean los tickets `CVC-67` a `CVC-78` y los de Fase 2 vuelven al Backlog hasta cerrar el bloque. Documentado en `AGENTS.md`, `docs/AGENT_REFERENCE.md` §10 y `docs/PROJECT_PLAN.md`.
- **Fase 2 (Backend) habilitada** (`CVC-54`): `asdd_profile` pasa a `mixed`, se quita la regla "no backend hasta cerrar Frontend", se aclara que las estimaciones de grade con IA son orientativas (no hacemos gradeos oficiales) y se registran las decisiones de arquitectura (Fastify en `server/`, contratos en `shared/`, precios en USD de referencia, ingesta de ventas con IA con revisión de admins, sin cobros por ahora) en `AGENTS.md`, `docs/AGENT_REFERENCE.md` §9 y `docs/PROJECT_PLAN.md`.
- `AGENTS.md` aligerado (de ≈5.700 a ≈2.600 tokens por turno): se conservan las reglas siempre activas y el detalle (layout completo, paleta, testing/CI, orquestación, commits/PR, mantenimiento de docs) pasa a `docs/AGENT_REFERENCE.md`, que se consulta solo cuando hace falta (CVC-53).
- Mercado: toda la fila (y la tarjeta de la galería) es clickeable hacia la ficha; las cajas selladas ya no muestran "#" sin número (formateador `cardTitle`) (CVC-41).
- El rango de precios de los filtros del Mercado y las etiquetas de costo/valor/target ya no dicen "USD": usan la moneda elegida (CVC-41).
- Actualización de `AGENTS.md`, `docs/RUNBOOKS.md` y `docs/PROJECT_PLAN.md` formalizando la libertad del Orchestrator para crear/asignar subagentes y consultar con opciones al humano, el alcance de `security-guardian` sobre configuraciones de GitHub Security (`CodeQL`, `Dependabot`, `Secret scanning`, `Private vulnerability reporting`), y los tickets `[TEST]` por fase (`CVC-46`, `CVC-48`, `CVC-49`) (`CVC-47`).
- Esquinas suaves en toda la app según Figma (`rounded-lg` en controles, `rounded-2xl` en paneles y modales, `rounded-full` en píldoras), `cursor-pointer` y subrayado al pasar sobre links como reglas globales (CVC-42).
- Se quitan las aclaraciones entre paréntesis de etiquetas y botones (ej. "Tabla (lista)", "Costo (USD)") en los 6 idiomas (CVC-42).
- Inicio: en escritorio entra sin scroll (también en 1280×720 y 1366×768 gracias a las variantes `short:` / `tiny:` por altura de pantalla) y, si aun así no entra (zoom), crece en vez de encimarse; buscador en forma de píldora (botón "Foto" y "Buscar →"), carta destacada más compacta y últimas ventas en acordeón en móvil (CVC-42).
- Búsqueda por foto en móvil: frente y dorso lado a lado y zonas de carga más chicas, sin scroll horizontal (CVC-42).
- El foco de teclado usa el color de la marca en toda la app (regla global `:focus-visible`) (CVC-42).
- Mi Colección: el resumen (Valor total, Rendimiento 30d, Cartas, Sellado) pasa a una franja compacta (2×2 en móvil) y el encabezado se achica (CVC-42).

### Removed
- `BaseSelect` (select nativo), reemplazado por `BaseDropdown` (CVC-42).
- `CompareSelectors` (3 desplegables del Comparador), reemplazado por el buscador de `ComparePicker` (CVC-42).

### Fixed
- Comparador: la tabla oculta para lectores de pantalla ensanchaba la página 34px en móvil (390px); ahora la oculta un `div` (detectado por el E2E) (CVC-46).

## 2026-12-07

### Fixed
- Actualización de `vue-tsc` (`^3.4.1`) y `minimatch` en `package.json` / `package-lock.json` (`npm audit`: `0` vulnerabilidades) para resolver las alertas moderadas de Dependabot (`CVC-45`).

### Added
- Subagente **`security-guardian`** en `AGENTS.md` y `docs/RUNBOOKS.md` para auditoría continua de seguridad/ciberseguridad, y mantenimiento automático de las 2 páginas oficiales en Confluence (`Business & Engineering - Knowledge Base` y `Plan Maestro · Fases, Bloques y Roadmap`) (`CVC-45`).
- Documentación operativa `docs/RUNBOOKS.md` con procedimientos probados para Jira, GitHub PRs, QA en localhost y registro de aprendizajes continuos (`CVC-44`).
- Reglas de orquestación agnóstica (**Orchestrator `tier: reasoning` + Subagentes `tier: fast`**), memoria viva en tickets (`### Memory & Docs Update`), actualización continua de documentación y normativa de **Testing, Automation & CI/CD** (Unit Tests, Test Cases por AC, E2E/Smoke y gates en GitHub Actions) en `AGENTS.md` y `docs/PROJECT_PLAN.md` (`CVC-44`).
- Vista Comparador (`/comparar`): 3 selectores (Carta 1/2/3, el que no se usa queda en "Ninguna" y no se puede repetir carta) y una columna por carta con foto, set y grado, precio, Tendencia 1M, Pop y liquidez alineados con `tabular-nums`; cada carta lleva a su ficha. Con menos de 2 cartas se muestra una guía con `BaseEmptyState` (CVC-37).
- Gráfico de evolución comparada: líneas superpuestas en % de variación desde el inicio del rango (1M / 6M / 1A / MÁX, reutiliza `buildPriceHistory`), leyenda con la variación de cada carta, tooltip con mouse o flechas del teclado y tabla oculta para lectores de pantalla (CVC-37).
- La selección se guarda en la URL (`/comparar?ids=a,b,c`): se mantiene al recargar y se puede compartir; sin `ids` arranca con Messi, Yamal y Maradona. Composable `useCompareSelection` (CVC-37).
- Tokens `series-1/2/3` (azul, naranja y verde agua, validados para daltonismo en Light y Dark) para identificar cada carta en el gráfico, y textos `compare.*` en ES/EN/FR (CVC-37).
- Vista Watchlist & Radar (`/radar`): panel de Alertas de Precio Objetivo con formulario (carta del catálogo + precio objetivo; una alerta por carta, si ya existe se actualiza), badge rojo con campana cuando la última venta baja al target o menos, link a la ficha, botón Eliminar y `BaseEmptyState` si no hay alertas (CVC-36).
- Panel de Subastas Activas (eBay, Goldin y CardHobby) con puja actual, cantidad de pujas y cuenta regresiva que se actualiza cada minuto ("Finalizada" al terminar); cada subasta lleva a la ficha de la carta (CVC-36).
- Store Pinia `useRadarStore` con persistencia de alertas en localStorage, mock `src/data/radar.ts` (2 alertas demo y 3 subastas), composable `useCountdown` (`useNow`, `formatRemaining`), tipos `PriceAlert`, `PriceAlertEntry`, `AuctionHouse` y `RadarAuction`, y textos `radar.*` en ES/EN/FR (CVC-36).
- Barra de navegación inferior en móvil (menos de 768px), adaptada de Figma 03 · Mobile App: Inicio, Mercado, Mi colección y "Más" (abre Checklists, Radar y Comparar; se cierra con Esc, al tocar afuera o al navegar). `navItems` suma el ícono de cada sección (CVC-38).

### Changed
- QA responsive a 390px: en móvil el menú superior se oculta y el encabezado queda en una sola fila (logo + controles); el contenido deja lugar para la barra inferior (CVC-38).
- Detalle de carta: "Últimas ventas" y "Pop Report" pasan de tabla con scroll horizontal a tarjetas en móvil; la imagen se limita a un ancho cómodo (CVC-38).
- Los tooltips de los gráficos de Detalle y Comparador se alinean al borde cuando el punto está cerca de un extremo, para no salirse de la pantalla (`useTooltipAnchor`) (CVC-38).
- Botones de Inicio ("Subir foto" / "Buscar") pasan a otra fila si no entran; botones chicos (Editar, eliminar alerta, Ver ficha, cerrar modales) con área táctil más grande en móvil; los modales usan `dvh` para no quedar tapados por la barra del navegador (CVC-38).
- Al cambiar de sección (barra inferior, menú o links) la página arranca arriba de todo; con Atrás/Adelante se recupera la posición y en el Comparador cambiar de carta no mueve el scroll (CVC-38).
- Tocar la sección en la que ya se está (barra inferior, "Más" o menú superior) sube al inicio de la página con scroll suave, sin perder la query actual (`useSectionLink`) (CVC-38).

## 2026-12-04

### Added
- Vista Mercado (`/mercado`): índice de precios con barra de filtros combinables (Competición, Grader, Formato y Rango USD), orden (mayor/menor valor, mayor suba 30D, más ventas por mes) y contador de resultados. La lista se actualiza en vivo y muestra `BaseEmptyState` con "Limpiar filtros" si no hay coincidencias (CVC-21).
- Tabla editorial con Pop, Liquidez, Tendencia 30D y Última venta; en móvil cada fila pasa a tarjeta con etiquetas visibles. "Ver ficha" aparece al pasar el mouse o con foco de teclado (CVC-21).
- Componentes `BaseSparkline` (barras verdes/rojas según la tendencia) y `BaseSelect` (select nativo con estilo de chip), store Pinia `useMarketStore` y textos `market.*` en ES/EN/FR (CVC-21).
- Formateadores `formatAmount` y `formatGrade`, y decimales configurables en `formatChange` (CVC-21).
- Toggle "Mesa (lista)" / "Galería (grilla)" en Mercado: la vista elegida se guarda en `usePreferencesStore` (localStorage) y los filtros se mantienen al cambiar (CVC-22).
- Vista galería con `CardGridTile` (foto protagonista, grado, última venta y tendencia 30D; toda la tarjeta lleva a la ficha) en grilla responsiva de 1 a 4 columnas (CVC-22).
- Vista Mi Colección (`/coleccion`): KPIs de Valor total (ganancia vs costo), Rendimiento 30d, Cartas (gradeadas / raw) y Producto sellado; tabs Todas / Gradeadas / Raw / Sellado con contador, listado con costo, valor actual y ROI, botón "Quitar" y `BaseEmptyState` si la colección está vacía (CVC-25).
- Formulario "Cargar carta o caja sellada" (diálogo nativo) para sumar ítems del catálogo con su precio de compra; la misma carta se puede cargar varias veces (CVC-25).
- Store Pinia `useCollectionStore` con persistencia en localStorage de ítems y tab activa, colección demo inicial (`src/data/collection.ts`) y textos `collection.*` en ES/EN/FR (CVC-25).
- Detalle de carta (`/cards/:id`): visor Frente / Dorso (placeholder "Dorso no disponible" si falta la foto), KPIs de Última venta, Tendencia 1M, Pop y Liquidez 30d, y últimas ventas multi-fuente. Si el id no existe se muestra `BaseEmptyState` con vuelta a Mercado (CVC-23).
- Gráfico de evolución de precio en barras SVG con rangos 1M / 6M / 1A / MÁX, tooltip de fecha y precio con mouse o flechas del teclado y variación del período. El historial es mock y se genera de forma determinística desde cada carta (`usePriceHistory`) (CVC-23).
- Botones "Agregar a Mi Colección" y "Seguir en Radar" con aviso "Próximamente" hasta que existan esas secciones (CVC-23).
- Campo opcional `backImage` en `TradingCard`, tipos `CardSide`, `ChartRange` y `PricePoint`, y textos `cardDetail.*` en ES/EN/FR (CVC-23).
- Búsqueda visual por foto en el Buscador Universal: pestaña "Subir foto / imagen" con recuadros de frente (obligatorio) y dorso (opcional), click o arrastrar y soltar, preview con línea de escaneo dorada y Top 3 coincidencias simuladas ordenadas por % de match, cada una con link a `/cards/:id`. Rechaza archivos que no sean JPG, PNG o WEBP con un mensaje claro (CVC-20).
- Composable `usePhotoSearch`, componentes `PhotoSearchPanel` y `PhotoDropzone`, respuesta mock en `src/data/photoMatches.ts` y dos cartas mock de Messi 2014 Prizm (Base Raw y Red/Blue /149 BGS 9.5) (CVC-20).
- Token `gold` (`#C9A24D`, igual en Light y Dark) y animación `scan` en Tailwind (CVC-20).
- Detalle de carta: tabla de últimas ventas multi-fuente (fuente, fecha, grado y precio) y bloque informativo "Pop Report y valor por grado" (Raw, PSA 9, PSA 10, BGS 9.5) con Pop, valor, barra comparativa, diferencia vs Raw y el grado de la carta resaltado. Se oculta en productos sellados (CVC-24).
- Campo opcional `grade` en `Sale`, campo `gradeReport` en `TradingCard` y helpers `GRADE_TONES` / `isSameGrade` en `useGrades` (CVC-24).
- Modal `CollectionItemModal` en Mi Colección para agregar y editar ítems: desde el catálogo (el grado lo define la carta) o manual (nombre, set, número, carta o caja sellada, grader y nota, y valor actual estimado opcional), con costo (>= 0) y fecha de compra. Valida campos requeridos con mensajes junto a cada campo (CVC-26).
- Eliminar un ítem desde el modal de edición, con confirmación previa. KPIs y lista se actualizan al instante y persisten en localStorage (CVC-26).
- Vista Sets & Checklists (`/checklists`): selector de set (3 sets mock de ~20 cromos entre base, paralelas y autógrafos), tarjeta de progreso con "X / Y cromos (% completado)" y barra, filtros Todas / Tengo / Me faltan / Paralelas y Autos con contador y listado donde toda la fila marca o desmarca "La tengo" / "Me falta" con click, Espacio o Enter (CVC-35).
- Store Pinia `useChecklistStore` con persistencia en localStorage de cromos marcados, set elegido y filtro activo; checklists mock en `src/data/checklists.ts` con algunas cartas marcadas de inicio, tipos `ChecklistSet`, `ChecklistCard`, `ChecklistRarity` y `ChecklistFilter`, y textos `checklists.*` en ES/EN/FR (CVC-35).
### Changed
- Datos mock: 5 o 6 ventas por carta con grado y fuentes eBay, Goldin, CardHobby, Heritage y PWCC, más su comparativa por grado (CVC-24).
- La barra de búsqueda de Inicio abre el Buscador Universal con el texto ya escrito; antes enviaba a `/mercado?q=`, que Mercado no leía (CVC-19).
- `SearchResultItem` acepta un `score` opcional para mostrar el badge "% match" (CVC-20).
- El botón "Subir foto / imagen" de Inicio abre el Buscador Universal directo en la pestaña de foto (CVC-20).
- En cada fila de Mi Colección el botón "Quitar" pasa a "Editar"; la fila muestra la fecha de compra y la etiqueta "Manual" en ítems cargados a mano (CVC-26).
- `CollectionItem` admite ítems manuales (`manual`) y `cardId` pasa a ser opcional; los datos guardados por CVC-25 siguen siendo válidos (CVC-26).
- `BaseSelect` se achica al ancho disponible y recorta con "…" las opciones largas, para que no desborde en móvil (CVC-35).
### Removed
- Textos "Próximamente" de la búsqueda por foto en el buscador (`search.comingSoon`) y en Inicio (`home.photoComingSoon`) (CVC-20).
- `AddCollectionItemDialog`, reemplazado por `CollectionItemModal` (CVC-26).

## 2026-12-02

### Added
- Pantalla de Inicio editorial en `/`: hero con buscador (envía a `/mercado?q=`), botón "Subir foto" con aviso de "próximamente", enlace a Mercado, vitrina con la carta destacada (inclinación y brillo sutiles) y 3 filas de Últimas Ventas Verificadas; la vitrina y cada venta llevan al detalle de la carta (CVC-18).
- Componentes `HomeHero`, `HomeSearchBar`, `FeaturedCardShowcase`, `FeaturedCardSlab` y `RecentSalesList` en `src/components/home/`, `BasePrice` en `base/` y selección mock de la portada en `src/data/home.ts` (CVC-18).
- Tokens `showcase-*`, iguales en Light y Dark, formateadores `formatAmount` y `formatGrade`, y textos `home.*` en ES/EN/FR (CVC-18).
- Buscador Universal (`UniversalSearchModal`): se abre con Ctrl+K / ⌘K o desde el botón del header, filtra el catálogo mock en vivo por texto (jugador, set, variante, número o certificado) o solo por certificado / UPC, y cada resultado abre `/cards/:id`. Esc o click afuera lo cierran. La pestaña de foto queda visible como "Próximamente" (CVC-19).
- Store `useSearchStore` y composable `useSearchShortcut` para abrir el buscador desde cualquier pantalla (CVC-19).
- Campos `cert` y `upc` en `TradingCard`, con valores mock en el catálogo, token `overlay` para el fondo de modales y textos `search.*` en ES/EN/FR (CVC-19).

### Changed
- `formatChange` acepta la cantidad de decimales (por defecto 2) (CVC-18).
- `HomeView` deja de mostrar la guía de precios, los filtros y la lista de cartas; esos componentes se conservan para usarlos en funcionalidades futuras (CVC-18).
- `useCardSearch` acepta un modo de búsqueda (`text` por defecto o `cert`) (CVC-19).

## 2026-11-26

### Added
- Store Pinia de tema y moneda con persistencia en localStorage (CVC-6).
- Router con rutas placeholder para mercado, colección, checklists, radar, comparación y detalle de carta; la guía actual permanece en `/` (CVC-6).
- Sistema de traducciones Español / English / Français: diccionarios en `src/i18n/`, composable tipado `useI18n` e idioma persistido en el store (default `es`). Las vistas placeholder ya usan las traducciones (CVC-7).
- Componente `BaseEmptyState` con corona reutilizable en SVG y slot para CTA (CVC-8).
- Variantes `crimson` y `outline` en `BaseButton` y tono `positive` en `BaseBadge`, según Figma (CVC-8).
- `AppTopNav`: cinta tricolor, logo, tabs con ruta activa, botón de búsqueda (visual), selectores de moneda e idioma y toggle Light/Dark; en móvil las tabs pasan a una segunda fila con scroll (CVC-10).
- `MarketPulseTicker`: barra PULSO 24H con datos mock en `src/data/marketPulse.ts` (CVC-10).
- Tokens `ribbon-mid` y `ticker-*`, iguales en Light y Dark (CVC-10).

### Removed
- `AppSidebar` y `AppHeader`, reemplazados por `AppTopNav` y `MarketPulseTicker` (CVC-10).

### Fixed
- Sidebar y etiquetas PRO usan tokens de tema para mantener contraste legible en Dark Mode (CVC-8).

### Changed
- Logo de marca actualizado a corona de tres puntas redondeadas y wordmark CARD VALUE (CVC-8).
- Componentes base ajustados a bordes de 2px, tokens de tema y cifras tabulares; incluye `BaseChip` según los criterios del ticket. `BaseBadge` pasa de borde a fondo suave como en Figma (CVC-8).
- `BrandLogo` en una sola línea y con navegación sin recarga (`RouterLink`). La tab "Colección" pasa a "Mi colección", como en Figma (CVC-10).

## 2026-11-23

### Added
- Tipos `Competition`, `SaleSource`, `Liquidity` y `Sale`, y campos `competition`, `source`, `liquidity`, `sparkline`, `recentSales` e `isSealed` en `TradingCard` (CVC-9).
- Imagen genérica `public/cards/placeholder-card.svg` para cartas sin foto (CVC-9).

### Changed
- Catálogo mock migrado a 8 ítems de Fútbol (Messi, Yamal, Maradona, Lautaro, Zidane, Bellingham y una Hobby Box sellada) según Figma (CVC-9).
- Categorías reemplazadas por competiciones de Fútbol: Mundial / FIFA, Champions League, Serie A y LaLiga (CVC-9).

### Removed
- Cartas e imágenes de Pokémon y F1 (CVC-9).
- Tokens de color `--color-*` del Design System de Figma en `src/style.css` para `Light` y `Dark Gold Edition` (se activa con la clase `.dark` en `<html>`), mapeados en `tailwind.config.js` con `darkMode: 'class'` (CVC-5).

### Changed
- Fuentes `Plus Jakarta Sans` (`font-sans`) y `Playfair Display` (`font-display`) reemplazan a Catamaran y Poppins (CVC-5).
- Los colores previos de Tailwind (`brand`, `ink`, `line`, `negative`, `grade-*`) pasan a ser alias de los nuevos tokens hasta migrar los componentes (CVC-5).

## 2026-11-22

### Added
- `AGENTS.md` con convenciones del proyecto y reglas permanentes para agentes de IA (ASDD obligatorio, comandos solo con aprobación humana, mantenimiento de `CHANGELOG.md` y `README.md`).
- `docs/PROJECT_PLAN.md` con visión, roles, fases, infraestructura y registro de decisiones.
- Configuración base del entorno y CI: `.nvmrc` (Node `22.22.2`), `.gitattributes`, `.editorconfig`, `.vscode/extensions.json`, `.github/CODEOWNERS`, `.github/pull_request_template.md`, `.github/workflows/ci.yml` y `.github/workflows/release.yml` (versionado SemVer por hito).
- `README.md` con descripción, stack, requisitos, comandos y estructura del proyecto.

### Changed
- Se excluyó `ai-workflow/` (metodología ASDD) del control de versiones.
- Actualizados `AGENTS.md` y `docs/PROJECT_PLAN.md` con el diseño maestro de Figma (`Light` + `Dark Gold Edition`), alcance inicial solo Fútbol, i18n (`ES/EN/FR`), jerarquía de features y reglas de tickets `[CONFIG]` / `[FE]` / `[BE]` / `[DB]` / `[TEST]` (Unit Tests).

## 2026-11-08

### Added
- Interfaz de guía de precios de cartas con Vue 3, Vite, TypeScript y Tailwind CSS.
- Catálogo de cartas con imágenes, categorías, búsqueda y filtros.
- Componentes reutilizables para navegación, presentación de cartas y datos de precio.

## 2026-11-07

### Changed
- Se excluyó `asdd-ai-workflow/` del control de versiones del proyecto.

### Added
- Estructura inicial del proyecto Card-Value-Collection.
