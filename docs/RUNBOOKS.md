# Runbooks Operativos y Memoria Viva

Guía rápida de procedimientos ya probados y validados para que el **Orchestrator** y los **Subagentes** ejecuten tareas repetitivas sin re-explorar flujos desde cero.

---

## 1. Jira (`https://facundodlf.atlassian.net` · Proyecto `CVC`)

- **URLs directas:**
  - Tablero Kanban: `https://facundodlf.atlassian.net/jira/software/projects/CVC/boards/1`
  - Backlog: `https://facundodlf.atlassian.net/jira/software/projects/CVC/boards/1/backlog`
  - Ticket directo: `https://facundodlf.atlassian.net/browse/CVC-<N>`
- **Columnas del tablero:** `To Do` (`Tareas por hacer`) → `In Progress` (`En curso`) → `In Review` (`En revisión`) → `Done` (`Finalizada`).
- **Creación de tickets (reglas fijas):**
  - Usar siempre la plantilla ASDD del perfil (`ai-workflow/templates/ticket.fe.md` o `ticket.be.md`) en español.
  - Incluir siempre `### Memory & Docs Update` y `### Definition of Done` dentro de `## Notes & Obvs`.
  - Asignar Épica padre (`Parent`), Labels de área + fase + bloque (`FE`/`BE`/`DB`/`CONFIG`/`TEST`, `fase-1`/`fase-2`, `bloque-1-3`, etc.) y responsable (`Sin asignar` en Backlog; persona asignada al pasar a `To Do`).
  - Al mover un ticket en el tablero o crearlo desde Backlog, recargar la vista o verificar el contador de columna para confirmar persistencia.

---

## 2. GitHub PRs (`card-value-org/Card-Value-Collection`)

- **URL directa:** `https://github.com/card-value-org/Card-Value-Collection/pulls`
- **Checklist rápido de revisión (antes de aprobar):**
  1. Verificar en *Files changed*: `<script setup lang="ts">`, imports `@/` (sin `../`), sin colores hex hardcodeados en componentes, sin `as any` / `@ts-ignore`.
  2. Verificar documentación: `CHANGELOG.md` sin encabezados duplicados de fecha, `README.md` sin capturas temporales ni archivos basura.
  3. **Conflictos frecuentes al mergear en cadena:** suelen ocurrir en `CHANGELOG.md`, `src/i18n/*.ts`, `src/types/index.ts`, `src/router/index.ts` y `README.md`. Si el conflicto es aditivo/simple (ej. juntar entradas de dos tickets en `CHANGELOG.md`), resolverlo limpio en el editor web; si es complejo en lógica Vue/TS, pedir `git pull origin main` al autor.
  4. **CI obligatorio:** esperar siempre a que `CI / PR & Branch Conventions` y `CI / Typecheck & Build` (y `Tests` cuando esté activo) estén en verde antes de aprobar y ejecutar **Squash and merge** (con borrado de rama).
  5. **Post-merge:** pasar el ticket correspondiente en Jira a **`Done` (`Finalizada`)** y actualizar `main` local si hace falta.

---

## 3. QA Visual y Funcional en Local (`http://localhost:5173`)

- **Viewports a validar:** Desktop (`1280x800`), Tablet (`768px`) y Mobile (`390x844`).
- **Temas y preferencias:** probar alternancia **Light** ↔ **Dark Gold**, monedas e idiomas.
- **Criterios de aprobación:**
  - `0` errores o excepciones en consola del navegador.
  - Cero scroll horizontal de página en Mobile `390px` ni recortes en header Desktop `1280px`.
  - Dropdowns con fondo opaco (`z-50`), `cursor-pointer` en todo elemento clickeable y `hover:underline` en links.

---

## 4. Guardián de Seguridad (`security-guardian`)

- **Responsabilidad:** auditar dependencias (`npm audit` / Dependabot), sanitización de inputs y XSS, manejo de secretos (`.env`, nunca en git), Auth/RBAC (`Guest` vs `Registrado`), CORS, headers, rate limiting, y **revisar/mantener activas las protecciones gratuitas de GitHub Security** (`Dependabot alerts + security updates`, `CodeQL`, `Secret scanning`, `Private vulnerability reporting`).
- **Flujo:** ejecuta auditoría bajo orden del Orchestrator, reporta hallazgos concretos con severidad y remediación, y nunca modifica reglas ni silencia alertas sin aprobación.

## 5. Confluence — Páginas Oficiales a Mantener

Mantener sincronizadas automáticamente ante cambios de arquitectura, seguridad, roadmap o cierre de hitos:
- **`Business & Engineering - Knowledge Base`:** `https://facundodlf.atlassian.net/wiki/spaces/CVC/pages/4128772/Business+Engineering+-+Knowledge+Base`
- **`Plan Maestro · Fases, Bloques y Roadmap`:** `https://facundodlf.atlassian.net/wiki/spaces/CVC/pages/393217/Plan+Maestro+Fases+Bloques+y+Roadmap`

## 6. Decisiones y Aprendizajes Acumulados

- **Stacking de PRs:** evitar apilar ramas salvo necesidad; cuando ocurra, mergear la PR base primero y esperar que GitHub re-apunte la dependiente a `main` antes de correr CI y mergear.
- **Documentación como gate:** toda PR debe mantener sincronizados `CHANGELOG.md`, `README.md` y los docs en `docs/` cuando corresponda.
- **Claves i18n en 6 idiomas:** `es.ts` define el tipo `Messages` y los otros 5 diccionarios lo cumplen; agregar cada clave nueva en los 6 a la vez (script que inserta después de una clave conocida), o `npm run typecheck` falla.
- **Paneles reutilizables:** antes de crear un carrusel, marco de gráfico o desplegable nuevo, usar `BasePanelCarousel`, `BaseChartFrame` + `useChartScale` y `BaseDropdown`.
- **Separación de responsabilidades en agentes:** el subagente ejecuta la orden exacta y reporta hechos observables; el Orchestrator verifica y recién ahí confirma al usuario.
