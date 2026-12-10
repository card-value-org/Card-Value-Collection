# Plan del Proyecto — KINGS CARDSAPP

Documento vivo de memoria y decisiones del proyecto. Debe consultarse antes de planificar fases, analizar referencias o redactar tickets.

---

## 1. Visión del producto

Construir la aplicación web de referencia para coleccionistas de cartas de **Fútbol (Soccer)**, tomando las mejores funcionalidades, herramientas, gráficos y resultados de plataformas existentes.

- **Jerarquía de features:**
  1. **Estrella (#1):** Buscador Universal de carta específica (nombre, valores, ID/certificado o **foto/imagen con Top 3 coincidencias**).
  2. **Principal (#2):** Mercado, cotizaciones y estadísticas con filtros avanzados (`MERCADO`).
  3. **Core / Retención:** Ficha de carta (ventas multi-fuente, Pop Report), Mi Colección (cartas + sellado, ROI), Checklists oficiales (Panini/Topps), Radar/Watchlist y Comparador.
- **Diferencial:** UI/UX limpia estilo galería europea (esquinas suaves, corona de 3 puntas redondas), **Light Mode** (`#FFFFFF`, `#F6F3EC`, `#00004A`, `#8A0A0A`) y **Dark Mode Gold Edition** (`#0B0B0E`, `#C9A24D`), i18n (**ES** default / **EN** / **FR** / **PT** / **JA** / **ZH**), 6 monedas (`USD/EUR/ARS/BRL/JPY/CNY`), y múltiples formatos de salida.
- **Regla sobre gradeo:** no hacemos gradeos oficiales ni somos un grader. Las páginas de empresas de gradeo (PSA, BGS, CGC) se usan **únicamente como fuente de información**. Las estimaciones de grade o pre-gradeo con IA son digitales (no se revisa la carta física), por eso son **orientativas** y se muestran siempre con aviso.
- **Diseño maestro (Figma):** `https://www.figma.com/design/LFddOklRxz3cTqxAf9odEM` (`01 · Design System`, `02 · Desktop App (1440px)`, `03 · Mobile App (390px)`, `04 · Tablet App (768px)`), con todas las pantallas en Light y Dark Gold y prototipo clickeable.

---

## 2. Equipo y roles

| Rol | Persona | GitHub | Responsabilidad |
| :--- | :--- | :--- | :--- |
| **PM / Tech Lead** | Facundo | `FacundoDLF` | Define el plan y prioridades, redacta tickets, hace `git pull` de cada rama para revisar y probar localmente, deja feedback y aprueba/mergea PRs. |
| **Dev Jr** | Franco | `FrancoCisneros1` | Arranca desde nivel 0; aprende desarrollando tickets reales de a poco, 100% asistido por IA. |

**Ritmo de trabajo:** avanzar de a poco, con pasos firmes y sin apuros, semana a semana.

---

## 3. Fases, Bloques y Totalizado

| Fase | Bloque (Épica en Jira) | Label | Alcance / Tickets | Estado |
| :--- | :--- | :--- | :--- | :--- |
| **Fase 0 · Setup Inicial** | **Bloque 0.1 · Entorno Local** | `CONFIG` `bloque-0-1` | `CVC-1`: Levantar app en `main` *(1 `[CONFIG]`)* | **Actual (`CVC-1` en `To Do`)** |
| **Fase 1 · Frontend & UI/UX** | **Bloque 1.1 · Cimientos & Diseño Base** | `FE` `bloque-1-1` | **6 `[FE]`:** Tokens Light/Dark + Fuentes, Pinia + Router, i18n (`ES/EN/FR`), Logo Corona + `Base*`, Catálogo mock Fútbol, `AppTopNav` + `Pulso 24h` | Backlog |
| **Fase 1 · Frontend & UI/UX** | **Bloque 1.2 · Core de Producto** | `FE` `bloque-1-2` | **9 `[FE]`:** Inicio Hero+Vitrina, Buscador Universal, Búsqueda Foto Top 3, Mercado Filtros/Sparklines, Mercado Lista/Grilla, Detalle Ficha+Gráfico, Detalle Ventas/Pop, Mi Colección KPIs, Mi Colección Modal | Pendiente |
| **Fase 1 · Frontend & UI/UX** | **Bloque 1.3 · Retención & Responsive** | `FE` `bloque-1-3` | **4 `[FE]`:** Sets & Checklists, Watchlist & Radar, Comparador, Mobile `390px` & QA | Pendiente |
| **Fase 1 · Frontend & UI/UX** | **Bloque 1.4 · Migración a Nuxt & Rebranding** | `FE` / `CONFIG` / `TEST` `bloque-1-4` | **10 tickets (`CVC-69` a `CVC-78`):** Nuxt 4 en modo SPA, estado compatible con SSR, i18n con rutas por idioma, SSR por ruta y SEO, tests, despliegue, y rebranding KINGS CARDSAPP (nombre, logos, favicon, docs) | **Actual** |
| **Fase 2 · Backend & DB** | **Bloque 2.1 · Infraestructura API & DB** | `DB` / `BE` `bloque-2-1` | **3 tickets:** `DB-0` (Supabase Postgres), `BE-0` (API Node + TS), Auth/Login | Backlog (`DB-0`, `BE-0`) |
| **Fase 2 · Backend & DB** | **Bloque 2.2 · API Base & Catálogo** | `BE` `bloque-2-2` | **3 `[BE]` espejo de `1.1`:** Preferencias usuario, Catálogo & búsqueda Fútbol, Pulso 24h | Backlog |
| **Fase 2 · Backend & DB** | **Bloque 2.3 · API Core & Colección** | `BE` `bloque-2-3` | **6 `[BE]` espejo de `1.2`:** Vitrina/ventas, Cert lookup, Visual Search IA, Historial precios, Agregador ventas/Pop, CRUD Colección | Pendiente |
| **Fase 2 · Backend & DB** | **Bloque 2.4 · API Retención** | `BE` `bloque-2-4` | **2 `[BE]` espejo de `1.3`:** Checklists oficiales Panini/Topps, Alertas Radar & subastas | Pendiente |
| **Fase 3 · Diferenciales & Prod.** | **Bloque 3.1 · Vitrinas & Outputs** | `FE` / `BE` `bloque-3-1` | **4 tickets (`2 FE` + `2 BE`):** Showcase público por URL, Exportación PDF catálogo / CSV | Pendiente |
| **Fase 3 · Diferenciales & Prod.** | **Bloque 3.2 · Herramientas & P2P** | `FE` / `BE` `bloque-3-2` | **4 tickets (`2 FE` + `2 BE`):** Escáner UPC sellado por cámara, Mercado / Trade P2P | Pendiente |
| **Fase 3 · Diferenciales & Prod.** | **Bloque 3.3 · Calidad & Deploy** | `CONFIG` `bloque-3-3` | **3 `[CONFIG]`:** Suite de tests (Vitest + API), Hosting producción, Dominio propio & monitoreo | Pendiente |

- **Totalizado planificado:** **4 Fases · 11 Bloques · 45 Tickets** (`23 FE` · `17 BE` · `4 CONFIG` · `1 DB`).
- **Nomenclatura en Jira:** Épicas `[FX.BY] Nombre` · Tareas `[FX.BY.Z][ÁREA] Título`.
- **Versionado SemVer:** `package.json` (`0.1.0` actual) + `CHANGELOG.md`, automatizado por hito mediante `.github/workflows/release.yml` (`0.2.0` fin F1.B1, `0.3.0` fin F1.B2, `0.4.0` fin F1.B3, `0.5.0` fin Fase 2, `1.0.0` fin Fase 3).

---

## 4. Infraestructura actual

- **Gestión de tickets (Jira Free):** `https://facundodlf.atlassian.net`
  - Proyecto: `Card Value Collection - Dashboard` · Key: **`CVC`** · Tipo: Team-managed, Kanban.
  - Columnas del tablero: **`To Do` → `In Progress` → `In Review` → `Done`**.
  - **Backlog:** activado para separar ideas/tickets futuros de la cola activa en `To Do`.
  - **Asignado predeterminado:** `Sin asignar`. *(Nota menor: el nombre interno del tablero `KAN board` no es editable en la UI team-managed).*
- **Repositorio y control de código (GitHub):**
  - Organización gratuita: **`card-value-org`** (Owners: `FacundoDLF` y `FrancoCisneros1`).
  - Repositorio público: `https://github.com/card-value-org/Card-Value-Collection`.
  - Protección de rama: ruleset **`Protect main`** activo (PR obligatorio + 1 aprobación, conversaciones resueltas, bypass para `Organization admin`, bloquea force-push y borrado de `main`).
  - Merge y CI: solo **Squash and merge** con borrado automático de ramas; GitHub Actions valida `typecheck`, `build`, título del PR y nombre de rama.
- **Diseño y Runtime:**
  - **Figma Free** integrado mediante el plugin oficial de Figma.
  - **Node.js `22.22.3`** fijado en `.nvmrc` y `package.json` (sube de `22.22.2` en `CVC-72` porque lo piden `@nuxtjs/sitemap` y `@nuxtjs/robots`).
- **Metodología (ASDD):**
  - Repositorio `https://github.com/FacudeLafuente/ai-workflow.git` clonado en la carpeta local `ai-workflow/` (excluida del git del proyecto en `.gitignore`). Tanto Facundo como Franco mantienen la misma estructura local.

---

## 5. Flujo de trabajo por ticket

1. El PM/TL redacta el ticket siguiendo el formato ASDD FE y lo ubica en `Backlog` / `To Do`.
2. Franco toma el ticket prioritario de `To Do`, se lo asigna y lo mueve a `In Progress` (**máximo 1 ticket en progreso a la vez**).
3. Crea una rama desde `main`, implementa asistido por IA y realiza commits siguiendo las convenciones de [`AGENTS.md`](../AGENTS.md).
4. Sube su rama a GitHub, abre el Pull Request hacia `main` y pasa el ticket a `In Review`.
5. Facundo hace `git pull` de la rama de Franco, prueba en local, revisa el código y aprueba o deja comentarios en el PR.
6. Si hay ajustes pedidos, el ticket vuelve a `In Progress`; cuando queda aprobado y mergeado en `main`, pasa a `Done`.

---

## 6. Reglas para la IA que asiste al PM/TL

- **Confirmación obligatoria:** no ejecutar ninguna acción (crear tickets, modificar Jira o GitHub, editar/crear código o archivos) sin confirmación previa explícita del PM/TL.
- **Planificar antes de ticketear:** primero se define y acuerda el plan; prohibido crear tickets "por las dudas".
- **Adecuación pedagógica:** tickets claros, **no ambiguos**, breves y simples (sin bloques largos de texto), con capturas adjuntas cuando ayuden.
- **Identificación y vínculo FE ↔ BE ↔ TEST:**
  - Todo ticket lleva prefijo en título y label en Jira: `[CONFIG]`, `[FE]`, `[BE]`, `[DB]` o `[TEST]`.
  - Por cada ticket `[FE]` se crea su ticket `[BE]` relacionado y vinculado en Backlog (además de `BE-0` y `DB-0` para setup inicial de backend/DB).
  - **Cobertura de Unit Tests (`[TEST]`):** al finalizar la implementación de las funcionalidades, crear los tickets de **Unit Tests** correspondientes vinculados a cada ticket `[FE]` (Vitest) y `[BE]` (tests de endpoints/servicios) que aplique, garantizando un flujo completo de testing en todo el código.
  - Cada ticket indica explícitamente si tiene **dependencia de orden** (`Bloqueado por ...`) o si es **paralelizable**.
- **Rama obligatoria en el ticket:** cada ticket de código incluye en `## ToDo` la instrucción explícita de crear una nueva rama desde `main` actualizada con el **nombre exacto de la rama** (para que el agente del dev advierta si intenta trabajar en `main`).
- **Definition of Done (DoD) obligatorio:** todo ticket incluye una sección explícita de **Definition of Done** para que el dev sepa exactamente qué debe lograr para darlo por terminado (en archivos ASDD vive como `### Definition of Done` dentro de `## Notes & Obvs` para preservar los 4 headings principales inmutables).
- **Formato de tickets:** todos los tickets siguen la plantilla inmutable ASDD (`## ToDo / ## AC / ## Links to Figma / ## Notes & Obvs` para FE/CONFIG; `## ToDo / ## AC / ## Contracts & Specs / ## Notes & Obvs` para BE/DB). *(Otros tipos como Bugs se definirán más adelante).*
- **Design-First Gate (Figma → código):** todo cambio visual del FE se diseña primero en Figma (3 resoluciones, Light + Dark Gold, prototipo incluido), lo aprueba al menos 1 de los 2 humanos (Facundo o Franco) y recién después se ejecuta el ticket de código. Todo ticket FE incluye en `## Links to Figma` los links exactos con `node-id`. Detalle en `AGENTS.md` y `docs/RUNBOOKS.md`.
- **Mantenimiento de la memoria (SSOT):** toda decisión de producto o proceso se registra en la sección *Registro de decisiones* de este archivo; toda convención técnica se agrega en `AGENTS.md` (ampliándolo sin descartar lo existente y sin duplicar reglas).

---

## 7. Registro de decisiones

- **2026-11-19:** Se elige **Jira Free** como herramienta de gestión (proyecto `CVC`, Kanban, columnas `To Do / In Progress / In Review / Done`, Backlog habilitado, responsable por defecto `Sin asignar`).
- **2026-11-19:** Se crea la organización gratuita **GitHub `card-value-org`** con ambos miembros como Owners, se transfiere el repositorio y se activa el ruleset **`Protect main`**.
- **2026-11-22:** Se fija el orden estricto de etapas: **Setup inicial (Fase 0) → Frontend y UI/UX (Fase 1) → Backend (Fase 2) → DB / Hosting / Dominios (Fase 3)**.
- **2026-11-22:** Se adopta la memoria persistente en el repositorio mediante **`AGENTS.md`** (ampliable progresivamente sin descartar contenido existente) y **`docs/PROJECT_PLAN.md`**.
- **2026-11-22:** Se define que el PM/TL hará `git pull` de la rama de cada ticket finalizado para revisar y probar antes de aprobar o dejar comentarios en el PR.
- **2026-11-22:** Reglas permanentes del agente en `AGENTS.md`: ASDD automático y obligatorio, respuestas claras y breves, ante dudas consultar (proponer, nunca suponer), comandos solo si un humano los solicita o aprueba, y verificación de `CHANGELOG.md` + `README.md` después de cada commit.
- **2026-11-22:** Se fijan convenciones de entorno y GitHub: Node.js `22.22.2` (`.nvmrc`), **Squash and merge** exclusivo, commits y títulos de PR en **inglés** con formato `<type>(<scope>): <description> CVC-<N>`, CI con GitHub Actions, **Figma Free** en el stack, y ambos miembros como Owners con bypass en `Protect main`.

- **2026-11-22:** Se aprueban el diseño maestro en Figma (`Light` + `Dark Gold Edition`, corona 3 puntas, i18n `ES/EN/FR`, solo Fútbol, jerarquía #1 Buscador Universal / #2 Mercado), la regla de tickets `[CONFIG]` / `[FE]` / `[BE]` / `[DB]` con espejo `[BE]` vinculado por cada `[FE]` (`BE-0` / `DB-0` futuros), y la obligación de indicar rama exacta y dependencias en cada ticket.
- **2026-11-22:** Se define incluir tickets **`[TEST]` de Unit Tests** vinculados a los tickets `[FE]` y `[BE]` correspondientes para asegurar cobertura de pruebas en toda la aplicación.
- **2026-12-07:** Se cierra la implementación base de **Fase 0 (`CVC-1`)** y **Fase 1 (`F1.B1`, `F1.B2`, `F1.B3` hasta `CVC-38`)**, y se agregan los tickets de pulido final FE (**`CVC-41`**, **`CVC-42`**) y autenticación Guest/Registrado (**`CVC-43`**) — ampliando a 6 idiomas (`ES/EN/FR/PT/JA/ZH`), 6 monedas (`USD/EUR/ARS/BRL/JPY/CNY`), toasts con tokens, carruseles/gráficas estilo bursátil, Radar Dashboard y Comparador 50/50.
- **2026-12-07:** Se incorpora la arquitectura agnóstica de **Orchestrator (`tier: reasoning`) + Subagentes especialistas (`tier: fast`)** con runbooks vivos en `docs/RUNBOOKS.md`, apartado `### Memory & Docs Update` en cada ticket, mantenimiento continuo de documentación y la normativa integral de **Testing, Automation & CI/CD** (Unit Tests, Test Cases por AC, E2E/Smoke y gates automáticos en GitHub Actions).
- **2026-12-08:** Se habilitan las protecciones gratuitas de GitHub Security (`Dependabot security updates`, `CodeQL`, `Private vulnerability reporting`), se formaliza la libertad del Orchestrator para crear/solicitar subagentes y consultar con opciones al humano, se asigna a `security-guardian` el mantenimiento continuo de seguridad en repo/código/app, y se crean los 3 tickets `[TEST]` por fase (`CVC-46` Fase 1 FE en `To Do`, `CVC-48` Fase 2 BE y `CVC-49` Fase 3 Prod en `Backlog`) (`CVC-47`).
- **2026-12-08:** Rediseño UI/UX (`CVC-42`): esquinas suaves según Figma, desplegable propio (`BaseDropdown`) en lugar de `<select>`, navbar de 2 niveles con pulso LIVE, galería estilo marketplace como vista por defecto en **Mercado y Mi Colección**, gráficos estilo bolsa (ejes, grilla y tooltip), carrusel de paneles con "fijar" en el Detalle, Checklists enlazadas al Mercado, Radar como **Dashboard de widgets** y Comparador 50/50 con las 3 cartas lado a lado. El botón "Ingresar" de Figma queda para `CVC-43`.
- **2026-12-08:** Autenticación simulada en FE (`CVC-43`): se arranca como **Invitado** (explora todo y ve los datos demo), el login es un **modal** (Google, Outlook, Email + contraseña, "Continuar como Invitado") que se abre desde "Ingresar" o al intentar guardar, y la acción pendiente se retoma tras ingresar. Las marcas "La tengo" de Checklists quedan libres para Invitado. La sesión real (OAuth / JWT) se conecta en `F2.B1`.
- **2026-12-08:** Testing de Fase 1 FE (`CVC-46`): **Vitest + Vue Test Utils + jsdom** para unit tests y **Playwright** para E2E en escritorio (1440px) y móvil (390px). Los unit tests van en `*.spec.ts` al lado del código y los E2E en `e2e/`. En CI, typecheck, unit tests, build y E2E son el gate obligatorio de cada PR. Las ramas `test/CVC-<N>-...` quedan habilitadas.
- **2026-12-08:** Se rediseña y **aprueba** el Figma completo (Desktop 1440, Mobile 390 y nueva página `04 · Tablet App (768px)`) con todas las pantallas en Light y Dark Gold, overlays, 6 monedas, 6 idiomas, Auth/Guest, Radar Dashboard, Comparador 50/50, Carta destacada PSA y `/Inicio` sin scrollbar vertical (`1440×760`). Se instituye el **Design-First Gate**: ningún cambio visual se codifica sin diseño aprobado en Figma por Facundo o Franco, y todo ticket FE lleva links `node-id` de Figma.

- **2026-12-08:** Se **habilita la Fase 2 (Backend)** (`CVC-54`). Decisiones: monorepo con backend en `server/` (Node 22 + TypeScript + **Fastify** + Zod) y contratos compartidos en `contracts/`; PostgreSQL y Auth en **Supabase** (plan Free, preparado para escalar); sin cobros ni planes por ahora (TBD): sin registro = funciones limitadas, con registro = toda la web, y los únicos admins son Facundo y Franco por lista de correos; **precios en USD de referencia** con moneda original en cada venta; datos de mercado con **APIs oficiales para anuncios activos + ingesta de ventas con IA (OpenRouter/Groq) con URL de origen, validación por código y cola de revisión de admins**; mercado inicial España (EUR), luego EE. UU. (USD) y Argentina (ARS); el apartado Mercado es un **agregador** de resultados de varios mercados con enlaces (sin compraventa interna); SEO por prerender/SSG de páginas públicas a evaluar en Fase 3. Se actualiza el backlog de Fase 2 con los contratos reales del FE y se crean los tickets `CVC-54` a `CVC-66`.
- **2026-12-08:** Se aprueba el **Bloque 1.4 (F1.B4): migración del frontend a Nuxt 4 y rebranding a KINGS CARDSAPP** antes de empezar el backend (`CVC-67` a `CVC-78`). Nuxt: páginas públicas con SSR y privadas en modo SPA, URLs por idioma, SEO base y sesión por cookie; Fastify sigue como API y los contratos compartidos van en `contracts/`. La migración no cambia lo visual. Marca nueva **KINGS CARDSAPP** con logos isologo, isotipo, logotipo e imagotipo (Light y Dark) definidos en Figma; sus tickets requieren links de Figma antes de asignarse. Franco queda solo con estos tickets en "Tareas por hacer"; los de Fase 2 vuelven al Backlog hasta cerrar el bloque.
- **2026-12-09:** Andamiaje Nuxt 4 en modo SPA (`CVC-69`): `src/` pasa a `app/`, las vistas a páginas por archivo con las mismas URLs y los mismos nombres de ruta, y `nuxt.config.ts` reemplaza a `index.html` y `vite.config.ts`. Se alinean `vue-router` 5, `vite` 8 y TypeScript 6 con Nuxt, y se adopta la regla estricta `noUncheckedIndexedAccess` que trae Nuxt. La comparación de 42 capturas contra `main` dio cero píxeles de diferencia.
- **2026-12-09:** Estado compatible con SSR (`CVC-70`): las preferencias (tema, idioma, moneda y layouts) pasan a cookies para que servidor y navegador pinten lo mismo. Los datos simulados del usuario siguen en localStorage, se leen solo en el navegador y se marcan con `skipHydrate`. Queda para `CVC-72` el menú de cuenta solo en cliente: con sesión guardada hoy difiere entre servidor y navegador.
- **2026-12-09:** URLs por idioma con `@nuxtjs/i18n` (`CVC-71`): español sin prefijo y `/en`, `/fr`, `/pt`, `/ja`, `/zh` para el resto. **No se detecta el idioma del navegador**: se entra en español salvo que el usuario haya elegido otro idioma, que se recuerda en la cookie `cvc-locale`. Las páginas publican `hreflang` con la URL de `NUXT_PUBLIC_I18N_BASE_URL`, que hay que definir en el despliegue.
- **2026-12-09:** Nombre nuevo en la app (`CVC-75`): KINGS CARDSAPP reemplaza a Card Value en el encabezado, el login, el buscador, el título del sitio y el paquete. Como el nombre es más largo, en móvil el texto del encabezado va un poco más chico para no cortar el botón de ingresar; queda para revisar contra el Figma móvil (`node-id=83-2`) en el PR. Los docs y herramientas se renombran en `CVC-78`. En el mismo ticket, a pedido de Franco, se arreglan los botones de ícono aplastados en móvil: las clases `max-md:`/`max-lg:` no se generaban desde `CVC-42`; queda prohibido usarlas.
- **2026-12-09:** SSR por ruta y SEO base (`CVC-72`): las páginas públicas (`/`, `/mercado`, `/checklists`, `/cards/...`) llegan renderizadas desde el servidor y las privadas (`/coleccion`, `/radar`, `/comparar`) siguen en modo SPA con `noindex`. Cada página tiene título, descripción y Open Graph por idioma; hay `/sitemap.xml` con los 6 idiomas, `robots.txt`, página 404 traducida y JSON-LD `WebSite`. Node sube a `22.22.3` (lo piden los módulos de sitemap y robots). El set y el filtro de Checklists pasan a cookies (cada navegador vuelve una vez al set por defecto). En producción hay que definir `NUXT_SITE_URL` y `NUXT_PUBLIC_I18N_BASE_URL`.
- **2026-12-09:** Tests de la migración (`CVC-73`): un E2E recorre los 6 idiomas y falla si aparece un error de consola o de hidratación (también con sesión y preferencias guardadas), si una privada deja de ser SPA con `noindex`, si alguna página genera scroll horizontal o si /Inicio deja de entrar en 1440×760. Las rutas privadas pasan a `app/utils/routeRules.ts` para poder probarlas. El CI ya corría los E2E sobre el build de Nuxt, así que no cambia.
- **2026-12-09:** Build y despliegue de Nuxt (`CVC-74`): `npm run build` genera `.output/` y `npm run preview` lo sirve sin errores; en producción se corre `node .output/server/index.mjs` con las variables `NUXT_SITE_URL`, `NUXT_PUBLIC_I18N_BASE_URL` y `NUXT_PUBLIC_API_BASE`. El hosting **no se decide todavía**: `docs/RUNBOOKS.md` §8 compara Cloudflare Workers, Vercel (Hobby no permite uso comercial), Netlify y un servidor Node; la elección queda para el ticket de hosting de producción (Bloque 3.3). Con esto termina la parte técnica de la migración; quedan los tickets de logos, favicon y docs del rebranding (`CVC-76` a `CVC-78`).
- **2026-12-10:** Docs del rebranding (`CVC-78`): la documentación del repo nombra al producto KINGS CARDSAPP. Jira, el repo y la organización de GitHub, Confluence y Figma siguen con el nombre anterior hasta que Facundo los renombre a mano (cambian las URLs); hasta entonces los docs los citan tal cual. Quedan `CVC-76` (logos) y `CVC-77` (favicon/OG), bloqueados porque el asiento View de Figma no permite exportar los SVG/PNG.

---

## 8. Pendientes próximos

- [ ] Conectar la organización `card-value-org` en Jira → *GitHub for Atlassian* (la app ya está instalada en Jira; falta ejecutar *Connect a GitHub organization*).
- [ ] Crear en Jira el ticket inicial `[CONFIG]` *(ya creado: `CVC-1` en `To Do`)* y cargar los bloques restantes (`1.2`, `1.3`, etc.) en Backlog.
- [ ] Al finalizar las funcionalidades, crear y ejecutar los tickets **`[TEST]` de Unit Tests** vinculados a los tickets `[FE]` y `[BE]` correspondientes (Vitest en FE + tests de API en BE). *(FE Fase 1 en curso con `CVC-46`: Vitest + Playwright y gate en CI; faltan `CVC-48` BE y `CVC-49` Prod.)*
- [ ] Cargar en Backlog los primeros tickets `[FE]` (refactor librería de componentes, variables Light/Dark, Pinia) junto con sus tickets `[BE]` espejo vinculados.
- [ ] Confirmar qué asistente de IA usa Franco en su máquina para evaluar si necesita un archivo puntero corto (por ejemplo `CLAUDE.md` o `.cursor/rules/`) que redirija a `AGENTS.md`.
