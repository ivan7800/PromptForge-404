# Changelog

## v4.3.0 — 2026-07-07

### Añadido
- Botón visible **Reset** en la cabecera para reiniciar la configuración desde cualquier vista.
- Mini ayuda integrada con flujo de uso rápido en seis pasos.
- 10 presets profesionales nuevos para multi-IA, Antigravity/Gemini novelas, KDP, GitHub, Intune/Autopilot, QA móvil, briefs de cliente, monetización, humanización de texto IA y evaluación comercial 9.5.

### Cambiado
- Exportación de biblioteca actualizada a `promptforge404-biblioteca-v4.3.json`.
- Versionado sincronizado a v4.3.0.

### Verificado
- `node --check app.js` sin errores de sintaxis.
- Selectores principales de botones, modales y acciones presentes en HTML.

## v4.2.0 — 2026-07-07

### Skin moderna y selector ampliado

- Añadidas 7 skins: Nexus, Oro, Inferno, Noir, Violeta, Matrix y Ártico.
- El selector deja de ser solo un punto de color y pasa a ser un control tipo pill con nombre visible.
- Cada skin modifica atmósfera completa: fondos, paneles, consola, selección, botones primarios y `theme-color`.
- Añadido hardening responsive del selector para móvil.

### Correcciones críticas / calidad

- Sincronizada versión a v4.2.0 en `app.js`, `index.html`, `manifest.json`, footer y documentación.
- Corregida línea duplicada del módulo anti-muletillas IA en el prompt generado.
- Eliminada instrucción duplicada menor al cambiar a la pestaña de salida.
- Mejorado el onboarding en pantallas pequeñas con `max-height`, scroll interno y mejor blur para evitar sensación de bloqueo.
- Actualizado nombre de exportación de biblioteca a `promptforge404-biblioteca-v4.2.json`.

---
## v4.1.0 — Hotfix onboarding bloqueado

- Corregido bloqueo visual de la guía inicial: el modal de onboarding podía quedarse visible aunque se pulsara una tarjeta, cerrar o “Prefiero configurarlo yo mismo”.
- Añadida regla CSS robusta para que cualquier elemento con `hidden` quede realmente oculto.
- Conservada la compatibilidad con GitHub Pages y funcionamiento 100% estático.


## v4.0.0 — 2026-07-07

### Added

- Biblioteca ampliada a **39 plantillas** profesionales.
- Biblioteca ampliada a **25 skills** reutilizables.
- Buscador de plantillas.
- Filtro de plantillas por categoría.
- Contador visible de plantillas filtradas.
- Campo de **variables inteligentes** (`{{clave}} = valor`).
- Bloque generado de variables inteligentes dentro del prompt final.
- Exportación de pack `.promptforge.json` con prompt, configuración, skills, loop y variables.
- Exportación de biblioteca v4 completa como JSON.
- Nuevas plantillas para:
  - Accesibilidad WCAG.
  - Performance web.
  - PWA offline.
  - SEO + Landing.
  - README profesional.
  - Release GitHub.
  - Error commit GitHub.
  - Cursor: edición segura.
  - React audit.
  - Python desktop.
  - ScriptForge CAU.
  - M365 Teams/Outlook.
  - Puntuar capítulos.
  - Sinopsis KDP.
  - Brief portada.
  - Auditoría inversor.
  - Privacidad local.
  - Mejorar un prompt.
  - Claude sin Markdown.
  - API / Backend audit.
  - Plan QA completo.
  - Mobile UX extremo.
  - Marca dark premium.
  - Manual de usuario.
  - Changelog limpio.
- Nuevas skills para accesibilidad, rendimiento, PWA, SEO, release, prompt QA, agentes, React, Python, copy, investor lens y revisión legal/safety.

### Changed

- Actualizada versión interna a `4.0.0`.
- Actualizado README con funciones reales de v4.
- Verificador de prompt reforzado: ahora también avisa si no hay skills o variables inteligentes.
- Mejorada utilidad de la biblioteca para GitHub Pages, CAU, novelas, KDP, Cursor y Claude.

### Fixed

- Conservada la corrección de v2.1/v3 que hace visible el panel de salida en escritorio.
- Validado `app.js` con `node --check`.
- Revisadas rutas relativas para GitHub Pages.

### Known limitations

- La app no llama a Claude ni a ningún modelo: genera prompts/workflows para copiar y usar fuera.
- La importación de biblioteca completa funciona como respaldo/exportación; para aplicar una configuración concreta se importa un pack de prompt.
- El verificador de prompt es una checklist heurística, no una evaluación objetiva de calidad.
