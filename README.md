# PromptForge 404 — AI Workflow Architect

Consola estática profesional para construir **workflows, prompts avanzados, loops de auditoría y skills reutilizables** para Claude, ChatGPT, Gemini, Cursor y GitHub Copilot.

100% HTML, CSS y JavaScript vanilla. Sin backend, sin build step, sin dependencias externas obligatorias. Funciona offline y está lista para GitHub Pages.

**Versión actual:** v4.3.0 — añade Reset visible, mini ayuda integrada, más presets profesionales, skins modernas completas y biblioteca v4.3 exportable como respaldo.

---

## Qué hace

1. Muestra una guía inicial con accesos rápidos para auditar apps, revisar novelas, seguridad, bugs y GitHub Pages.
2. Permite elegir caso de uso, modelo destino, roles expertos, skills reutilizables, loop de trabajo y variables del proyecto.
3. Genera en vivo un prompt profesional con fases, criterios de verificación y formato adaptado a Claude, ChatGPT, Gemini, Cursor, Copilot o Universal.
4. Incluye una biblioteca v4.3 con **49 plantillas** y **25 skills** orientadas a trabajo profesional.
5. Permite buscar y filtrar plantillas por categoría: IA/prompts, Web/PWA, GitHub, Código, CAU/sistemas, Novelas/KDP, Seguridad, UX/marca, Marketing, QA, Documentación y Negocio.
6. Añade **variables inteligentes** tipo `{{lenguaje}} = JavaScript`, `{{entorno}} = GitHub Pages` para crear prompts reutilizables entre proyectos.
7. Incluye un constructor de loops editable: activar/desactivar pasos, reordenar, añadir pasos propios, guardar loops y recuperarlos.
8. Incorpora módulo anti-muletillas IA como revisión editorial de naturalidad, repeticiones, tono artificial y voz narrativa. No afirma detectar IA con certeza.
9. Tiene verificador de prompt con puntuación sobre 10 y avisos accionables.
10. Guarda historial local en `localStorage`, sin enviar datos fuera del navegador.

## Skins visuales

La v4.3 incluye 7 skins modernas y persistentes en `localStorage`:

- Nexus — cian tecnológico, skin por defecto.
- Oro — premium/dorado.
- Inferno — rojo operativo.
- Noir — monocromo profesional.
- Violeta — cyber/IA.
- Matrix — verde terminal.
- Ártico — azul frío corporativo.

Cada skin cambia acentos, fondos, paneles, selección, consola y color de tema del navegador.

---

## Plantillas destacadas

### Apps, GitHub y web

- Auditoría hasta 9,5/10
- Bugs GitHub Pages
- Error commit GitHub
- README profesional
- Release GitHub
- Performance web
- PWA offline
- Accesibilidad WCAG
- SEO + Landing
- Mobile UX extremo
- Marca dark premium

### Código y agentes

- Claude Code / Cursor
- Cursor: edición segura
- Refactorización
- React audit
- Python desktop
- API / Backend audit
- Plan QA completo

### CAU, sistemas y scripting

- Script PowerShell/BAT
- ScriptForge CAU
- M365 Teams/Outlook
- CAU: diagnóstico de incidencia

### Novelas, KDP y edición

- Novela para KDP
- Prompt para novelas
- Puntuar capítulos
- Sinopsis KDP
- Brief portada
- Eliminar muletillas IA

### Negocio, seguridad y documentación

- Auditoría de seguridad
- Privacidad local
- Auditoría inversor
- Informe CTO/inversor
- Manual de usuario
- Changelog limpio
- Mejorar un prompt
- Claude sin Markdown
- Skill Claude profesional

---

## Skills incluidas

La biblioteca incluye módulos reutilizables como:

- Prompt Looping
- Claude Project Skill
- GitHub Pages QA
- Editor anti-muletillas
- Novela / KDP
- UX Premium
- CAU / Windows
- Security Review
- Docs / README
- Skill CTO
- Skill QA
- Skill Editor literario
- Skill PowerShell
- Accesibilidad WCAG
- Performance Web
- PWA / Offline
- SEO / Metadata
- Release Manager
- Prompt QA
- Cursor / Agente
- React Frontend
- Python Desktop
- Copy Landing
- Investor Lens
- Legal / Safety Check

Cada skill puede exportarse como `.md` desde su tarjeta.

---

## Acciones disponibles

- Copiar prompt.
- Descargar como `.txt`.
- Descargar como `.md`.
- Descargar como `.json`.
- Exportar pack `.promptforge.json` con prompt, configuración, skills, loop y variables inteligentes.
- Guardar en historial local.
- Cargar desde historial.
- Exportar historial completo.
- Importar packs `.json`.
- Exportar biblioteca v4.3 completa.
- Exportar skills individuales como `.md`.
- Guardar y cargar loops personalizados.
- Limpiar configuración.
- Modo Claude sin Markdown.
- Modo fases.

---

## Estructura del proyecto

```text
promptforge404/
├── index.html         Estructura de la app
├── style.css          Sistema visual oscuro premium
├── app.js             Datos, estado, generador y lógica UI
├── manifest.json      Manifest PWA básico
├── icon.svg           Icono/favicon vectorial
├── README.md          Documentación
├── CHANGELOG.md       Historial de versiones
├── AUDIT_REPORT.md    Informe de auditoría
└── LICENSE            Licencia MIT
```

No hay pasos de build. Los archivos se sirven tal cual.

---

## Uso local

Abre `index.html` directamente o sirve la carpeta con un servidor local:

```bash
python3 -m http.server 8080
```

Después visita:

```text
http://localhost:8080
```

---

## Despliegue en GitHub Pages

1. Crea un repositorio, por ejemplo `PromptForge-404`.
2. Sube los archivos de la raíz del proyecto, no el ZIP.
3. Ve a **Settings → Pages**.
4. Selecciona rama `main` y carpeta `/root`.
5. Guarda.

URL esperada:

```text
https://ivan7800.github.io/PromptForge-404/
```

---

## Privacidad

Todo funciona en el navegador. El historial y los loops guardados usan `localStorage`. La app no tiene backend, no llama APIs externas y no sube datos del usuario.

---

## Notas de mantenimiento

- Los datos principales están al inicio de `app.js`.
- Las plantillas v4 se añaden en la sección `V4 LIBRARY EXTENSIONS`.
- El generador vive en `buildBlocks()` y `generatePrompt()`.
- Los filtros de plantillas usan `TEMPLATE_CATEGORIES` y `getTemplateCategory()`.
- Las variables inteligentes se parsean con `parseExtraVars()`.

---

## Licencia

MIT — ver [LICENSE](./LICENSE).


## v4.3.0 — Reset, ayuda y presets profesionales

- Añadido botón visible **Reset** en la cabecera para empezar de cero desde cualquier vista.
- Añadida mini página/modal de **Ayuda rápida** dentro de la app.
- Añadidos 10 presets profesionales nuevos: multi-IA, Antigravity novela, KDP launch, GitHub upload clean, Intune/Autopilot, regresión móvil, brief web cliente, monetización, humanizar texto IA y app comercial 9.5.
- La exportación de biblioteca pasa a `promptforge404-biblioteca-v4.3.json`.

## v4.2.0 — Skins modernas

Añadidas 7 skins visuales completas, selector tipo pill con nombre visible, `theme-color` dinámico, onboarding móvil reforzado, versiones sincronizadas y pequeñas limpiezas de calidad en el prompt generado.

## v4.1.0 — Hotfix onboarding

Corrección crítica: el atributo HTML `hidden` quedaba anulado por la regla CSS `.onboarding { display:flex; }`, por lo que la guía inicial podía permanecer visible aunque JavaScript la cerrara. Se añade una regla robusta `[hidden] { display:none !important; }` y selectores específicos para onboarding, drawer, paneles y elementos auxiliares.
