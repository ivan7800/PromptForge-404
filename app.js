/* ==========================================================================
   PromptForge 404 — app.js
   Vanilla JS, no build step, no dependencies. Runs entirely client-side.
   Structure:
     1. Data (use cases, models, roles, loop steps, muletillas, templates)
     2. State
     3. Render functions (paint state -> DOM)
     4. Prompt generator (state -> final text)
     5. Actions (copy / download / history / clear)
     6. Wiring (event listeners, init)
   ========================================================================== */

(function () {
  "use strict";

  const APP_VERSION = "4.3.0";

  /* ------------------------------------------------------------------ */
  /* 1. DATA                                                             */
  /* ------------------------------------------------------------------ */

  const USE_CASES = [
    { id: "audit-app", glyph: "AP",    label: "Auditoría de app web", desc: "Bugs, rendimiento, UX",
      focus: [
        "Revisar la app de forma sistemática: funcionalidad, rendimiento, accesibilidad y UX.",
        "Detectar errores de JavaScript, rutas rotas, dependencias que fallan y casos límite no controlados.",
        "Puntuar el estado actual sobre 10 y justificar la puntuación con evidencia concreta.",
        "Priorizar los hallazgos por impacto real en el usuario, no por facilidad de arreglo."
      ] },
    { id: "github-ready", glyph: "GH", label: "GitHub Ready", desc: "Deploy y compatibilidad",
      focus: [
        "Verificar que el proyecto es 100% funcional en GitHub Pages sin backend ni build step.",
        "Comprobar rutas relativas, mayúsculas/minúsculas en nombres de archivo y enlaces internos.",
        "Confirmar que no hay claves, tokens ni datos sensibles en el repositorio.",
        "Revisar que el README explica instalación, uso y despliegue con precisión."
      ] },
    { id: "novela", glyph: "NV",       label: "Revisión de novela", desc: "Estructura y prosa",
      focus: [
        "Analizar estructura narrativa, ritmo, arcos de personaje y coherencia interna.",
        "Detectar incoherencias de trama, cronología o voz narrativa entre capítulos.",
        "Evaluar la prosa a nivel de frase: variedad sintáctica, verbos débiles, adjetivación excesiva.",
        "Proponer cortes y reescrituras quirúrgicas, no reescrituras completas salvo que sea imprescindible."
      ] },
    { id: "kdp", glyph: "KD",          label: "Amazon KDP", desc: "Preparación de publicación",
      focus: [
        "Preparar el manuscrito para publicación en Amazon KDP: formato, front matter y back matter.",
        "Revisar metadatos: título, subtítulo, categorías, palabras clave y sinopsis de venta.",
        "Comprobar maquetación para impresión (márgenes, huérfanas/viudas, numeración) y para ebook.",
        "Señalar cualquier elemento que pueda causar un rechazo en la revisión de KDP."
      ] },
    { id: "muletillas", glyph: "AI",   label: "Corrección de muletillas IA", desc: "Naturalidad del texto",
      focus: [
        "Actuar como editor humano, no como detector de IA: el objetivo es mejorar el texto, no acusarlo.",
        "Identificar patrones de repetición léxica, frases genéricas y tono artificial.",
        "Proponer alternativas concretas para cada fragmento señalado, con el mismo significado.",
        "Preservar la voz e intención original del autor en todas las correcciones."
      ] },
    { id: "diseno-web", glyph: "UI",   label: "Diseño web", desc: "Visual y experiencia",
      focus: [
        "Evaluar la identidad visual: paleta, tipografía, jerarquía y coherencia con la marca.",
        "Revisar la experiencia de navegación y los puntos de fricción en el recorrido del usuario.",
        "Comprobar el comportamiento responsive en móvil, tablet y escritorio.",
        "Proponer mejoras concretas, priorizadas por impacto visual y de usabilidad."
      ] },
    { id: "powershell", glyph: "PS",   label: "PowerShell / BAT", desc: "Scripting y automatización",
      focus: [
        "Revisar el script en busca de errores lógicos, rutas hardcodeadas y falta de manejo de errores.",
        "Comprobar buenas prácticas: parámetros nombrados, verbos aprobados, comentarios de cabecera.",
        "Evaluar el impacto de ejecutar el script en un entorno corporativo real.",
        "Proponer una versión corregida y comentada, lista para producción."
      ] },
    { id: "cau", glyph: "CAU",          label: "CAU / soporte técnico", desc: "Diagnóstico e incidencias",
      focus: [
        "Diagnosticar la incidencia siguiendo un protocolo claro: síntoma, causa probable, verificación.",
        "Redactar la solución en lenguaje claro para un usuario no técnico.",
        "Incluir pasos de verificación para confirmar que la incidencia queda resuelta.",
        "Documentar el caso de forma reutilizable para futuras incidencias similares."
      ] },
    { id: "seguridad", glyph: "SEC",    label: "Seguridad", desc: "Vulnerabilidades y hardening",
      focus: [
        "Revisar superficies de ataque: entradas de usuario, dependencias, permisos y secretos expuestos.",
        "Clasificar cada hallazgo por severidad (crítico, alto, medio, bajo) con justificación.",
        "Proponer mitigaciones concretas y, cuando aplique, el fragmento de código corregido.",
        "No asumir buenas prácticas por defecto: verificar cada supuesto de seguridad."
      ] },
    { id: "uxui", glyph: "UX",         label: "UX/UI", desc: "Interfaz y usabilidad",
      focus: [
        "Evaluar la interfaz desde la perspectiva del usuario final, no del desarrollador.",
        "Revisar jerarquía visual, contraste, tamaño de zonas táctiles y estados de foco.",
        "Detectar fricciones en flujos clave (alta, pago, formulario, onboarding).",
        "Proponer un rediseño priorizado, distinguiendo cambios rápidos de cambios estructurales."
      ] },
    { id: "marketing", glyph: "MK",    label: "Marketing", desc: "Posicionamiento y copy",
      focus: [
        "Evaluar la propuesta de valor y si se comunica con claridad en los primeros segundos.",
        "Revisar el copy: claridad, beneficio percibido y llamada a la acción.",
        "Analizar el encaje entre mensaje y público objetivo declarado.",
        "Proponer variantes de copy priorizadas por impacto esperado en conversión."
      ] },
    { id: "documentacion", glyph: "DOC",label: "Documentación", desc: "Claridad técnica",
      focus: [
        "Revisar que la documentación permite a alguien nuevo entender y usar el proyecto sin ayuda externa.",
        "Comprobar que ejemplos, comandos y rutas mencionados son correctos y están actualizados.",
        "Detectar huecos: pasos asumidos como obvios que no lo son para un lector externo.",
        "Proponer una estructura clara: qué es, cómo se instala, cómo se usa, cómo se despliega."
      ] }
  ];

  const MODELS = [
    { id: "claude", glyph: "CL",  label: "Claude", desc: "Anthropic",
      note: "Usa instrucciones directas y estructura clara por bloques. Evita relleno conversacional; Claude responde mejor a criterios explícitos y ejemplos concretos." },
    { id: "chatgpt", glyph: "GPT", label: "ChatGPT", desc: "OpenAI",
      note: "Estructura en Markdown con encabezados y listas. Define explícitamente el formato de salida esperado para evitar respuestas genéricas." },
    { id: "gemini", glyph: "GM",  label: "Gemini", desc: "Google",
      note: "Sé explícito con el rol y el contexto al inicio del prompt. Gemini responde bien a instrucciones numeradas y a límites de longitud claros." },
    { id: "cursor", glyph: "CU",  label: "Cursor", desc: "IDE con IA",
      note: "Referencia archivos y rutas concretas del proyecto. Pide cambios acotados a archivos específicos en lugar de reescrituras globales." },
    { id: "copilot", glyph: "CP", label: "GitHub Copilot", desc: "Autocompletado + chat",
      note: "Formula la petición como comentario de código o instrucción de commit. Sé específico sobre el lenguaje, el archivo y el estándar de estilo a seguir." },
    { id: "universal", glyph: "ALL", label: "Universal", desc: "Cualquier modelo",
      note: "Estructura neutral, sin dependencias de sintaxis específica de un proveedor. Compatible con cualquier asistente conversacional." }
  ];

  const ROLES = [
    { id: "cto", glyph: "CTO", label: "CTO", voice: "un CTO con visión de producto y de negocio, capaz de traducir hallazgos técnicos en riesgo e impacto" },
    { id: "arquitecto", glyph: "ARQ", label: "Arquitecto software", voice: "un arquitecto de software senior, centrado en mantenibilidad, escalabilidad y deuda técnica" },
    { id: "qa", glyph: "QA", label: "QA Senior", voice: "un QA senior implacable, que asume que todo está roto hasta que se demuestre lo contrario" },
    { id: "seguridad", glyph: "SEC", label: "Experto en seguridad", voice: "un experto en seguridad ofensiva, que piensa en cómo se rompería esto antes que en cómo funciona" },
    { id: "disenador-uxui", glyph: "UX", label: "Diseñador UX/UI", voice: "un diseñador UX/UI senior con criterio editorial fuerte y cero tolerancia a la fricción innecesaria" },
    { id: "product-manager", glyph: "PM", label: "Product Manager", voice: "un product manager que prioriza por impacto real en el usuario y en el negocio, no por preferencia personal" },
    { id: "editor-literario", glyph: "ED", label: "Editor literario", voice: "un editor literario profesional, exigente pero respetuoso con la voz del autor" },
    { id: "kdp-expert", glyph: "KDP", label: "Experto Amazon KDP", voice: "un experto en autopublicación en Amazon KDP, que conoce los motivos habituales de rechazo" },
    { id: "administrador-windows", glyph: "WIN", label: "Administrador Windows", voice: "un administrador de sistemas Windows con experiencia en entornos corporativos reales" },
    { id: "powershell-expert", glyph: "PS1", label: "Experto PowerShell", voice: "un experto en PowerShell centrado en scripts robustos, seguros y mantenibles" }
  ];

  // Default loop steps, in the spec's canonical order. `on` = included by default.
  const DEFAULT_LOOP = [
    { id: "analiza",   label: "Analiza",                 desc: "Examina el material de entrada al completo antes de opinar.", on: true },
    { id: "detecta",   label: "Detecta problemas",        desc: "Lista cada problema encontrado, con evidencia concreta.", on: true },
    { id: "prioriza",  label: "Prioriza por impacto",      desc: "Ordena los problemas de mayor a menor impacto real.", on: true },
    { id: "corrige",   label: "Corrige",                  desc: "Aplica o propone la corrección para cada problema priorizado.", on: true },
    { id: "verifica",  label: "Verifica",                 desc: "Comprueba que la corrección resuelve el problema sin crear otros.", on: true },
    { id: "repite",    label: "Repite",                   desc: "Vuelve al análisis hasta agotar hallazgos o alcanzar el nivel exigido.", on: false },
    { id: "informe",   label: "Genera informe final",      desc: "Resume el estado final, lo corregido y lo pendiente.", on: true }
  ];

  const MULETILLAS_CATEGORIES = [
    { id: "repeticiones",   label: "Repeticiones" },
    { id: "genericas",      label: "Frases genéricas" },
    { id: "tono",           label: "Tono artificial" },
    { id: "redundancias",   label: "Redundancias" },
    { id: "explicaciones",  label: "Exceso de explicaciones" },
    { id: "naturalidad",    label: "Falta de naturalidad" },
    { id: "voz",            label: "Voz narrativa inconsistente" }
  ];


  const SKILLS = [
    {
      id: "prompt-looping", glyph: "LOOP",
      label: "Prompt Looping",
      desc: "Analiza → corrige → verifica",
      instructions: [
        "Trabaja en ciclos cerrados: analiza el material, detecta problemas, corrige o propone corrección, verifica el resultado y repite si quedan fallos.",
        "No finalices el trabajo si todavía hay problemas críticos sin tratar; separa lo corregido de lo pendiente.",
        "En cada iteración, explica qué cambió y qué criterio usaste para dar el ciclo por válido."
      ]
    },
    {
      id: "claude-project", glyph: "PRJ",
      label: "Claude Project Skill",
      desc: "Instrucciones de proyecto",
      instructions: [
        "Redacta el resultado para que pueda pegarse como Project Instructions o como skill reutilizable en Claude.",
        "Mantén instrucciones estables, accionables y reutilizables; evita referencias demasiado puntuales salvo que el usuario las indique.",
        "Divide el comportamiento esperado en rol, proceso, validación y formato de salida."
      ]
    },
    {
      id: "github-pages", glyph: "GH",
      label: "GitHub Pages QA",
      desc: "Rutas y despliegue",
      instructions: [
        "Verifica rutas relativas, nombres de archivo con mayúsculas/minúsculas, enlaces internos, assets, manifest, favicon y compatibilidad sin backend.",
        "Busca causas habituales de error al subir por la web de GitHub: demasiados archivos, carpetas innecesarias, rutas demasiado largas o archivos duplicados.",
        "Entrega una versión lista para subir con estructura limpia y sin archivos temporales."
      ]
    },
    {
      id: "anti-muletillas", glyph: "AI",
      label: "Editor anti-muletillas",
      desc: "Naturalidad editorial",
      instructions: [
        "Actúa como editor humano: detecta frases formularias, repeticiones, transiciones mecánicas, exceso de explicaciones y tono genérico.",
        "No afirmes que un texto es IA; formula los hallazgos como problemas de estilo, naturalidad o voz.",
        "Propón cambios quirúrgicos que preserven intención, significado, ritmo y voz del autor."
      ]
    },
    {
      id: "novela-kdp", glyph: "KDP",
      label: "Novela / KDP",
      desc: "Publicación y prosa",
      instructions: [
        "Evalúa estructura, ritmo, conflicto, coherencia, personajes, diálogos, atmósfera, final de capítulo y preparación para Amazon KDP.",
        "Puntúa por capítulo cuando haya capítulos y separa problemas de trama, estilo, ortografía, maquetación y comercialidad.",
        "Indica si el texto es publicable, qué lo frena y qué cambios tienen mayor impacto."
      ]
    },
    {
      id: "ux-premium", glyph: "UX",
      label: "UX Premium",
      desc: "Diseño profesional",
      instructions: [
        "Audita la interfaz como usuario final exigente: claridad, jerarquía, contraste, estados, navegación móvil, accesibilidad y sensación premium.",
        "No propongas cambios decorativos sin impacto; prioriza fricciones que impiden entender, confiar o actuar.",
        "Incluye mejoras rápidas y mejoras estructurales por separado."
      ]
    },
    {
      id: "cau-windows", glyph: "CAU",
      label: "CAU / Windows",
      desc: "Soporte y scripts",
      instructions: [
        "Redacta pasos de diagnóstico reproducibles para CAU nivel 1/2 y separa comandos de verificación, reparación y reversión.",
        "Para BAT/PS1, exige cabecera, comprobación de permisos, logging opcional, control de errores y mensajes claros para el técnico.",
        "Advierte cuando una acción pueda requerir permisos elevados o afectar a políticas corporativas."
      ]
    },
    {
      id: "security-review", glyph: "SEC",
      label: "Security Review",
      desc: "Riesgo y hardening",
      instructions: [
        "Clasifica riesgos por severidad e impacto: crítico, alto, medio, bajo.",
        "Busca exposición de secretos, dependencias inseguras, entradas no controladas, permisos excesivos y operaciones destructivas.",
        "Incluye mitigación concreta y prueba de verificación cuando sea posible."
      ]
    },
    {
      id: "docs-readme", glyph: "DOC",
      label: "Docs / README",
      desc: "Documentación GitHub",
      instructions: [
        "Genera documentación clara para GitHub: qué es, funciones, estructura, uso local, despliegue, privacidad, limitaciones y changelog.",
        "Evita promesas exageradas; distingue funciones reales de ideas futuras.",
        "Incluye instrucciones suficientes para que alguien externo pueda ejecutar o publicar el proyecto sin pedir ayuda."
      ]
    },
    {
      id: "skill-cto", glyph: "CTO",
      label: "Skill CTO",
      desc: "Riesgo y visión de negocio",
      instructions: [
        "Traduce cada hallazgo técnico a riesgo de negocio: qué pasa si no se corrige, a quién afecta y con qué urgencia.",
        "Distingue decisiones reversibles de irreversibles; exige más evidencia antes de recomendar las irreversibles.",
        "Cierra siempre con una recomendación clara de qué hacer primero y por qué, no solo con un diagnóstico."
      ]
    },
    {
      id: "skill-qa", glyph: "QA",
      label: "Skill QA",
      desc: "Casos límite y verificación",
      instructions: [
        "Asume que cualquier ruta no probada explícitamente está rota hasta que se demuestre lo contrario.",
        "Cubre estados vacíos, errores de red, entradas inválidas, doble clic, recarga a mitad de flujo y pantallas pequeñas.",
        "Para cada bug reportado, indica pasos exactos de reproducción y el criterio de verificación de que quedó resuelto."
      ]
    },
    {
      id: "skill-editor-literario", glyph: "LIT",
      label: "Skill Editor literario",
      desc: "Prosa y estructura narrativa",
      instructions: [
        "Revisa a dos niveles: estructura (arco, ritmo, tensión) y frase (verbos débiles, adjetivación, repeticiones).",
        "Respeta la voz del autor; toda sugerencia debe justificarse por claridad o impacto, no por gusto personal del editor.",
        "Señala el problema, cita el fragmento afectado y propón una alternativa concreta, nunca solo la crítica."
      ]
    },
    {
      id: "skill-powershell", glyph: "PS1",
      label: "Skill PowerShell",
      desc: "Scripts robustos y seguros",
      instructions: [
        "Exige `Set-StrictMode`, manejo de errores con `try/catch` y parámetros tipados y validados en cada script.",
        "Nunca hardcodees rutas, credenciales o nombres de equipo: usa parámetros o variables de entorno.",
        "Añade un bloque de ayuda (`.SYNOPSIS`, `.EXAMPLE`) y confirma acciones destructivas antes de ejecutarlas."
      ]
    }
  ];

  const TEMPLATES = [
    { id: "t-audit", label: "Auditoría hasta 9,5/10", state: {
      useCase: "audit-app", model: "universal", roles: ["cto", "arquitecto", "qa"],
      loopOn: ["analiza","detecta","prioriza","corrige","verifica","repite","informe"], loopRepeat: 3,
      skills: ["prompt-looping","github-pages","ux-premium","security-review","docs-readme"],
      muletillas: false, muletillasCats: [],
      project: "", type: "aplicación web", goal: "Elevar la calidad de la app a un mínimo de 9,5/10 en funcionalidad, rendimiento y UX.",
      audience: "usuarios finales y equipo técnico", strictness: "auditoría brutal", format: "informe estructurado",
      constraints: "sin backend, sin dependencias externas obligatorias, compatible con GitHub Pages",
      noMarkdown: false, phases: true } },

    { id: "t-kdp", label: "Novela para KDP", state: {
      useCase: "kdp", model: "universal", roles: ["editor-literario", "kdp-expert"],
      loopOn: ["analiza","detecta","corrige","verifica","informe"], loopRepeat: 1,
      skills: ["anti-muletillas","novela-kdp"],
      muletillas: true, muletillasCats: ["repeticiones","genericas","naturalidad"],
      project: "", type: "novela", goal: "Dejar el manuscrito listo para publicación en Amazon KDP, en impresión y ebook.",
      audience: "lectores del género y equipo de revisión de KDP", strictness: "publicación / producción", format: "informe estructurado",
      constraints: "mantener la voz original del autor, cambios quirúrgicos y justificados",
      noMarkdown: false, phases: true } },

    { id: "t-muletillas", label: "Eliminar muletillas IA", state: {
      useCase: "muletillas", model: "universal", roles: ["editor-literario"],
      loopOn: ["analiza","detecta","corrige","verifica"], loopRepeat: 1,
      skills: ["anti-muletillas"],
      muletillas: true, muletillasCats: MULETILLAS_CATEGORIES.map(c => c.id),
      project: "", type: "texto narrativo", goal: "Hacer que el texto suene natural y humano sin perder su significado ni su voz.",
      audience: "lectores del texto final", strictness: "alto", format: "texto corregido",
      constraints: "no reescribir párrafos enteros si basta con corregir frases puntuales",
      noMarkdown: false, phases: false } },

    { id: "t-github", label: "Bugs GitHub Pages", state: {
      useCase: "github-ready", model: "cursor", roles: ["arquitecto", "qa"],
      loopOn: ["analiza","detecta","prioriza","corrige","verifica","informe"], loopRepeat: 1,
      skills: ["github-pages","docs-readme"],
      muletillas: false, muletillasCats: [],
      project: "", type: "sitio estático GitHub Pages", goal: "Dejar el sitio 100% funcional en GitHub Pages, sin errores de consola ni rutas rotas.",
      audience: "visitantes del sitio y futuros mantenedores", strictness: "alto", format: "lista priorizada",
      constraints: "sin backend, sin build step, rutas relativas, compatible con navegadores modernos",
      noMarkdown: false, phases: true } },

    { id: "t-powershell", label: "Script PowerShell/BAT", state: {
      useCase: "powershell", model: "copilot", roles: ["administrador-windows", "powershell-expert"],
      loopOn: ["analiza","detecta","corrige","verifica","informe"], loopRepeat: 1,
      skills: ["cau-windows","security-review"],
      muletillas: false, muletillasCats: [],
      project: "", type: "script PowerShell", goal: "Obtener un script robusto, comentado y seguro para un entorno corporativo real.",
      audience: "equipo de IT", strictness: "alto", format: "código con comentarios",
      constraints: "manejo de errores explícito, sin rutas hardcodeadas, comentario de cabecera con uso y parámetros",
      noMarkdown: false, phases: false } },

    { id: "t-uxui", label: "Rediseño UX premium", state: {
      useCase: "uxui", model: "universal", roles: ["disenador-uxui", "product-manager"],
      loopOn: ["analiza","detecta","prioriza","corrige","verifica"], loopRepeat: 1,
      skills: ["ux-premium"],
      muletillas: false, muletillasCats: [],
      project: "", type: "interfaz web", goal: "Elevar la interfaz a un nivel premium sin sacrificar usabilidad ni rendimiento.",
      audience: "usuarios finales del producto", strictness: "alto", format: "lista priorizada",
      constraints: "mantener la identidad de marca existente, responsive real, accesible por teclado",
      noMarkdown: false, phases: true } },


    { id: "t-claude-skill", label: "Skill Claude profesional", state: {
      useCase: "documentacion", model: "claude", roles: ["cto", "arquitecto", "qa"],
      loopOn: ["analiza","detecta","prioriza","corrige","verifica","repite","informe"], loopRepeat: 2,
      skills: ["claude-project","prompt-looping","github-pages","docs-readme"],
      muletillas: false, muletillasCats: [],
      project: "", type: "skill / instrucciones de proyecto para Claude", goal: "Crear un sistema reutilizable de instrucciones profesionales para trabajar con IA en proyectos reales.",
      audience: "usuarios profesionales de Claude, ChatGPT, Gemini, Cursor y Copilot", strictness: "publicación / producción", format: "informe estructurado",
      constraints: "usable como Project Instructions, sin depender de herramientas externas, claro y accionable",
      noMarkdown: true, phases: true } },

    { id: "t-claude-code", label: "Claude Code / Cursor", state: {
      useCase: "audit-app", model: "cursor", roles: ["arquitecto", "qa"],
      loopOn: ["analiza","detecta","corrige","verifica"], loopRepeat: 1,
      skills: ["prompt-looping","github-pages"],
      muletillas: false, muletillasCats: [],
      project: "", type: "repositorio de código", goal: "Ejecutar una sesión de trabajo agéntica: entender el repo, acotar el cambio y aplicarlo sin romper nada existente.",
      audience: "el propio desarrollador y futuros colaboradores del repo", strictness: "alto", format: "código con comentarios",
      constraints: "cambios acotados a los archivos necesarios, sin reescrituras masivas, respeta el estilo de código ya existente",
      noMarkdown: false, phases: false } },

    { id: "t-security-audit", label: "Auditoría de seguridad", state: {
      useCase: "seguridad", model: "universal", roles: ["seguridad", "arquitecto"],
      loopOn: ["analiza","detecta","prioriza","corrige","verifica","informe"], loopRepeat: 2,
      skills: ["security-review","docs-readme"],
      muletillas: false, muletillasCats: [],
      project: "", type: "aplicación o script", goal: "Encontrar y cerrar vulnerabilidades reales antes de exponer el proyecto en producción o en GitHub público.",
      audience: "equipo técnico responsable de publicar el proyecto", strictness: "auditoría brutal", format: "informe estructurado",
      constraints: "clasificar cada hallazgo por severidad, no dar por buena ninguna práctica sin verificarla",
      noMarkdown: false, phases: true } },

    { id: "t-refactor", label: "Refactorización", state: {
      useCase: "audit-app", model: "cursor", roles: ["arquitecto", "qa"],
      loopOn: ["analiza","detecta","prioriza","corrige","verifica"], loopRepeat: 1,
      skills: ["prompt-looping"],
      muletillas: false, muletillasCats: [],
      project: "", type: "módulo de código existente", goal: "Reducir deuda técnica y mejorar mantenibilidad sin cambiar el comportamiento observable.",
      audience: "el equipo que mantiene el código a partir de ahora", strictness: "alto", format: "código con comentarios",
      constraints: "cero cambios de comportamiento salvo que se indique lo contrario, cambios pequeños y verificables uno a uno",
      noMarkdown: false, phases: false } },

    { id: "t-novela-review", label: "Prompt para novelas", state: {
      useCase: "novela", model: "universal", roles: ["editor-literario"],
      loopOn: ["analiza","detecta","corrige","verifica","informe"], loopRepeat: 1,
      skills: ["skill-editor-literario"],
      muletillas: true, muletillasCats: ["repeticiones","tono","voz"],
      project: "", type: "novela o manuscrito en curso", goal: "Obtener una revisión editorial honesta de estructura, ritmo y prosa antes de dar el manuscrito por cerrado.",
      audience: "el autor, antes de pasar a corrección final o KDP", strictness: "alto", format: "informe estructurado",
      constraints: "no reescribir capítulos completos, señalar y justificar cada cambio propuesto",
      noMarkdown: false, phases: true } },

    { id: "t-cau-diagnostico", label: "CAU: diagnóstico de incidencia", state: {
      useCase: "cau", model: "universal", roles: ["administrador-windows"],
      loopOn: ["analiza","detecta","corrige","verifica"], loopRepeat: 1,
      skills: ["skill-qa"],
      muletillas: false, muletillasCats: [],
      project: "", type: "incidencia de soporte técnico", goal: "Diagnosticar la incidencia y dejar una solución verificable, redactada para un usuario no técnico.",
      audience: "usuario final que reporta la incidencia y técnico que la documenta", strictness: "estándar", format: "informe estructurado",
      constraints: "lenguaje claro sin jerga técnica innecesaria, pasos numerados y verificables",
      noMarkdown: true, phases: false } },

    { id: "t-diseno-premium", label: "Diseño web premium", state: {
      useCase: "diseno-web", model: "universal", roles: ["disenador-uxui"],
      loopOn: ["analiza","detecta","prioriza","corrige"], loopRepeat: 1,
      skills: ["ux-premium"],
      muletillas: false, muletillasCats: [],
      project: "", type: "identidad visual de un sitio o app", goal: "Elevar la identidad visual a un nivel premium: paleta, tipografía, jerarquía y sensación de marca coherente.",
      audience: "visitantes y usuarios finales del sitio", strictness: "alto", format: "lista priorizada",
      constraints: "evitar defaults genéricos de IA, justificar cada decisión de diseño con el contenido real",
      noMarkdown: false, phases: true } },

    { id: "t-informe", label: "Informe CTO/inversor", state: {
      useCase: "documentacion", model: "universal", roles: ["cto", "product-manager"],
      loopOn: ["analiza","prioriza","informe"], loopRepeat: 1,
      skills: ["docs-readme"],
      muletillas: false, muletillasCats: [],
      project: "", type: "informe ejecutivo", goal: "Explicar el estado del proyecto, sus riesgos y su valor de forma clara para una audiencia no técnica.",
      audience: "inversores y dirección", strictness: "publicación / producción", format: "informe estructurado",
      constraints: "sin jerga técnica innecesaria, cifras y hechos verificables, máximo una página de resumen ejecutivo",
      noMarkdown: false, phases: true } }
  ];



  /* ------------------------------------------------------------------ */
  /* 1B. V4 LIBRARY EXTENSIONS                                           */
  /* ------------------------------------------------------------------ */

  SKILLS.push(
    {
      id: "accessibility-wcag", glyph: "A11Y",
      label: "Accesibilidad WCAG",
      desc: "Contraste, teclado y semántica",
      instructions: [
        "Revisa contraste, navegación por teclado, foco visible, labels, roles ARIA y orden lógico de lectura.",
        "Distingue problemas críticos de accesibilidad de mejoras cosméticas; prioriza lo que bloquea el uso real.",
        "Para cada hallazgo, da el criterio de verificación y una corrección concreta en HTML/CSS/JS cuando proceda."
      ]
    },
    {
      id: "performance-web", glyph: "PERF",
      label: "Performance Web",
      desc: "Carga, peso y fluidez",
      instructions: [
        "Detecta cuellos de botella de carga, renderizado, JavaScript innecesario, assets pesados y repintados costosos.",
        "Prioriza mejoras que se noten en móvil real y en conexiones medias, no solo microoptimizaciones.",
        "Incluye una lista de pruebas manuales y métricas esperadas después de cada mejora."
      ]
    },
    {
      id: "pwa-offline", glyph: "PWA",
      label: "PWA / Offline",
      desc: "Manifest, caché y experiencia offline",
      instructions: [
        "Comprueba manifest, iconos, theme-color, comportamiento sin conexión y fallos habituales al servir desde GitHub Pages.",
        "Si hay service worker, verifica rutas de caché, versionado y estrategia de actualización segura.",
        "La app debe degradar bien si el navegador no soporta alguna API."
      ]
    },
    {
      id: "seo-metadata", glyph: "SEO",
      label: "SEO / Metadata",
      desc: "Título, descripción y compartición",
      instructions: [
        "Revisa title, meta description, headings, estructura semántica, Open Graph/Twitter Cards si proceden y contenido visible inicial.",
        "Evita promesas vacías: el copy SEO debe coincidir con lo que la herramienta realmente hace.",
        "Propón metadatos listos para pegar y un checklist de publicación."
      ]
    },
    {
      id: "release-manager", glyph: "REL",
      label: "Release Manager",
      desc: "Versionado y entrega final",
      instructions: [
        "Exige versionado claro, changelog, notas de release y separación entre cambios funcionales, visuales y correcciones.",
        "Antes de publicar, revisa que no queden textos de versiones anteriores ni estados incompletos.",
        "Entrega un resumen de publicación que pueda copiarse en GitHub Releases."
      ]
    },
    {
      id: "prompt-quality", glyph: "PQA",
      label: "Prompt QA",
      desc: "Claridad y control de salida",
      instructions: [
        "Evalúa el prompt por rol, contexto, objetivo, restricciones, proceso, criterio de verificación y formato de salida.",
        "Señala ambigüedades que podrían provocar respuestas genéricas o demasiado largas.",
        "Propón una versión mejorada y explica qué cambió solo cuando aporte valor práctico."
      ]
    },
    {
      id: "cursor-agent", glyph: "AGT",
      label: "Cursor / Agente",
      desc: "Cambios acotados en repositorios",
      instructions: [
        "Ordena al agente inspeccionar antes de editar: mapa de archivos, puntos de entrada, dependencias y riesgos.",
        "Pide cambios mínimos y reversibles; prohíbe reescrituras masivas si no son necesarias.",
        "Exige que liste archivos modificados, pruebas ejecutadas y riesgos pendientes al final."
      ]
    },
    {
      id: "react-frontend", glyph: "R",
      label: "React Frontend",
      desc: "Componentes y estado",
      instructions: [
        "Revisa componentes, props, estado, efectos, accesibilidad, rendimiento y separación de responsabilidades.",
        "Evita añadir librerías si el problema puede resolverse con código simple y mantenible.",
        "Incluye casos límite: estados vacíos, errores, loading, datos nulos, mobile y teclado."
      ]
    },
    {
      id: "python-desktop", glyph: "PY",
      label: "Python Desktop",
      desc: "Apps locales y empaquetado",
      instructions: [
        "Revisa estructura del proyecto, entorno virtual, dependencias, rutas multiplataforma y errores de empaquetado.",
        "Separa funcionalidad core de interfaz para que pueda probarse sin abrir la UI.",
        "Incluye pasos de build, prueba local y distribución sin asumir conocimientos avanzados del usuario final."
      ]
    },
    {
      id: "copy-landing", glyph: "COPY",
      label: "Copy Landing",
      desc: "Hero, CTA y conversión",
      instructions: [
        "Revisa si el primer pantallazo comunica qué es, para quién es y por qué importa.",
        "Elimina copy genérico, claims inflados y frases de plantilla; sustituye por beneficios concretos.",
        "Propón hero, subtítulo, CTA, prueba social o bloque de confianza cuando proceda."
      ]
    },
    {
      id: "investor-lens", glyph: "INV",
      label: "Investor Lens",
      desc: "Valor, moat y riesgo",
      instructions: [
        "Evalúa el proyecto como activo: problema, público, diferenciación, barreras, coste de mantenimiento y potencial de monetización.",
        "Distingue entre demo bonita, utilidad real y producto vendible.",
        "Cierra con una decisión: publicar, mejorar antes de publicar, pivotar o descartar."
      ]
    },
    {
      id: "legal-safety", glyph: "SAFE",
      label: "Legal / Safety Check",
      desc: "Privacidad y límites de uso",
      instructions: [
        "Revisa privacidad, tratamiento local de datos, textos legales mínimos, avisos de uso responsable y claims potencialmente problemáticos.",
        "No des asesoramiento legal definitivo; identifica riesgos y recomienda revisión profesional cuando el impacto sea alto.",
        "Evita funciones que induzcan a uso abusivo, evasión o daño; propone alternativas defensivas y legítimas."
      ]
    }
  );

  TEMPLATES.push(
    { id: "t-a11y", label: "Accesibilidad WCAG", category: "web", state: {
      useCase: "uxui", model: "universal", roles: ["disenador-uxui", "qa"],
      loopOn: ["analiza","detecta","prioriza","corrige","verifica","informe"], loopRepeat: 1,
      skills: ["accessibility-wcag","ux-premium","prompt-quality"],
      muletillas: false, muletillasCats: [],
      project: "", type: "interfaz web", goal: "Detectar y corregir barreras de accesibilidad que impidan usar la app con teclado, lector de pantalla o bajo contraste.",
      audience: "usuarios finales en móvil y escritorio", strictness: "publicación / producción", format: "lista priorizada",
      constraints: "no romper la estética premium; cada corrección debe ser verificable manualmente", extraVars: "{{criterio}} = WCAG práctico\n{{dispositivos}} = móvil, tablet y escritorio",
      noMarkdown: false, phases: true } },

    { id: "t-performance", label: "Performance web", category: "web", state: {
      useCase: "audit-app", model: "universal", roles: ["arquitecto", "qa"],
      loopOn: ["analiza","detecta","prioriza","corrige","verifica","informe"], loopRepeat: 1,
      skills: ["performance-web","github-pages"],
      muletillas: false, muletillasCats: [],
      project: "", type: "web app estática", goal: "Reducir peso, bloqueos y fricción de carga para que la app se sienta rápida en móvil real.",
      audience: "usuarios de GitHub Pages y portfolio", strictness: "alto", format: "informe estructurado",
      constraints: "sin herramientas de build obligatorias; priorizar cambios seguros en HTML, CSS y JS", extraVars: "{{entorno}} = GitHub Pages\n{{prioridad}} = móvil real",
      noMarkdown: false, phases: true } },

    { id: "t-pwa-offline", label: "PWA offline", category: "web", state: {
      useCase: "github-ready", model: "universal", roles: ["arquitecto", "qa"],
      loopOn: ["analiza","detecta","corrige","verifica","informe"], loopRepeat: 1,
      skills: ["pwa-offline","github-pages","release-manager"],
      muletillas: false, muletillasCats: [],
      project: "", type: "PWA estática", goal: "Convertir o verificar la app como PWA instalable, robusta y usable sin conexión cuando sea posible.",
      audience: "usuarios que abren la herramienta desde navegador o móvil", strictness: "publicación / producción", format: "lista priorizada",
      constraints: "no cachear datos privados; evitar service worker si añade riesgo innecesario", extraVars: "{{scope}} = repositorio GitHub Pages\n{{offline}} = preferible pero no obligatorio",
      noMarkdown: false, phases: true } },

    { id: "t-seo-landing", label: "SEO + Landing", category: "marketing", state: {
      useCase: "marketing", model: "universal", roles: ["product-manager"],
      loopOn: ["analiza","detecta","prioriza","corrige","informe"], loopRepeat: 1,
      skills: ["seo-metadata","copy-landing"],
      muletillas: false, muletillasCats: [],
      project: "", type: "landing page", goal: "Mejorar el primer impacto, el posicionamiento y la conversión sin convertir la página en una plantilla genérica.",
      audience: "visitantes nuevos que no conocen el proyecto", strictness: "alto", format: "texto corregido",
      constraints: "copy claro, específico y verificable; evitar claims exagerados", extraVars: "{{cta_principal}} = probar la app\n{{tono}} = profesional premium",
      noMarkdown: false, phases: true } },

    { id: "t-readme-pro", label: "README profesional", category: "github", state: {
      useCase: "documentacion", model: "universal", roles: ["arquitecto", "product-manager"],
      loopOn: ["analiza","detecta","corrige","verifica","informe"], loopRepeat: 1,
      skills: ["docs-readme","release-manager"],
      muletillas: false, muletillasCats: [],
      project: "", type: "repositorio GitHub", goal: "Crear un README claro, vendible y técnicamente preciso que explique instalación, uso, funciones y despliegue.",
      audience: "visitantes de GitHub y futuros usuarios", strictness: "publicación / producción", format: "texto corregido",
      constraints: "no documentar funciones que no existan; incluir estructura de archivos y limitaciones", extraVars: "{{licencia}} = MIT\n{{deploy}} = GitHub Pages",
      noMarkdown: false, phases: true } },

    { id: "t-release-notes", label: "Release GitHub", category: "github", state: {
      useCase: "documentacion", model: "universal", roles: ["product-manager", "qa"],
      loopOn: ["analiza","prioriza","informe"], loopRepeat: 1,
      skills: ["release-manager","docs-readme"],
      muletillas: false, muletillasCats: [],
      project: "", type: "release de GitHub", goal: "Preparar notas de versión limpias para publicar una release profesional en GitHub.",
      audience: "usuarios, colaboradores y evaluadores del proyecto", strictness: "alto", format: "informe estructurado",
      constraints: "separar añadido, cambiado, corregido y pendiente; no exagerar el alcance", extraVars: "{{version}} = vX.Y.Z\n{{estado}} = GitHub-ready",
      noMarkdown: false, phases: true } },

    { id: "t-cursor-safe-edit", label: "Cursor: edición segura", category: "code", state: {
      useCase: "audit-app", model: "cursor", roles: ["arquitecto", "qa"],
      loopOn: ["analiza","detecta","corrige","verifica","informe"], loopRepeat: 1,
      skills: ["cursor-agent","prompt-looping"],
      muletillas: false, muletillasCats: [],
      project: "", type: "repositorio existente", goal: "Modificar el mínimo código necesario para resolver el problema sin introducir regresiones ni reescrituras masivas.",
      audience: "desarrollador que revisará el diff", strictness: "alto", format: "código con comentarios",
      constraints: "leer antes de editar; listar archivos tocados; no cambiar arquitectura salvo que sea imprescindible", extraVars: "{{rama}} = main\n{{criterio_diff}} = pequeño y verificable",
      noMarkdown: false, phases: false } },

    { id: "t-react-audit", label: "React audit", category: "code", state: {
      useCase: "audit-app", model: "cursor", roles: ["arquitecto", "qa", "disenador-uxui"],
      loopOn: ["analiza","detecta","prioriza","corrige","verifica","informe"], loopRepeat: 1,
      skills: ["react-frontend","accessibility-wcag","performance-web"],
      muletillas: false, muletillasCats: [],
      project: "", type: "app React", goal: "Auditar componentes, estado, accesibilidad y rendimiento para dejar la app lista para usuarios reales.",
      audience: "usuarios finales y mantenedores frontend", strictness: "publicación / producción", format: "lista priorizada",
      constraints: "sin añadir dependencias salvo justificación clara; conservar la intención visual existente", extraVars: "{{framework}} = React\n{{testing}} = manual + consola",
      noMarkdown: false, phases: true } },

    { id: "t-python-app", label: "Python desktop", category: "code", state: {
      useCase: "audit-app", model: "universal", roles: ["arquitecto", "qa"],
      loopOn: ["analiza","detecta","prioriza","corrige","verifica","informe"], loopRepeat: 1,
      skills: ["python-desktop","security-review","docs-readme"],
      muletillas: false, muletillasCats: [],
      project: "", type: "aplicación Python local", goal: "Revisar estructura, errores, empaquetado e instrucciones para que la app pueda ejecutarse y distribuirse sin fricción.",
      audience: "usuarios Windows y mantenedores del código", strictness: "alto", format: "informe estructurado",
      constraints: "no depender de rutas absolutas; incluir comandos reproducibles", extraVars: "{{python}} = 3.12+\n{{empaquetado}} = PyInstaller o Nuitka",
      noMarkdown: false, phases: true } },

    { id: "t-git-commit-error", label: "Error commit GitHub", category: "github", state: {
      useCase: "github-ready", model: "universal", roles: ["qa", "arquitecto"],
      loopOn: ["analiza","detecta","prioriza","corrige","verifica","informe"], loopRepeat: 1,
      skills: ["github-pages","release-manager"],
      muletillas: false, muletillasCats: [],
      project: "", type: "subida web a GitHub", goal: "Encontrar por qué GitHub no permite hacer commit o publicar el proyecto y entregar una estructura limpia para subir.",
      audience: "usuario que sube archivos desde la web de GitHub", strictness: "alto", format: "lista priorizada",
      constraints: "considerar límite de muchos archivos, rutas largas, duplicados, nombres problemáticos y archivos innecesarios", extraVars: "{{subida}} = interfaz web de GitHub\n{{objetivo}} = publicar en Pages",
      noMarkdown: true, phases: true } },

    { id: "t-scriptforge-cau", label: "ScriptForge CAU", category: "systems", state: {
      useCase: "powershell", model: "universal", roles: ["administrador-windows", "powershell-expert", "qa"],
      loopOn: ["analiza","detecta","corrige","verifica","informe"], loopRepeat: 1,
      skills: ["cau-windows","skill-powershell","security-review"],
      muletillas: false, muletillasCats: [],
      project: "", type: "script BAT/PS1 para CAU", goal: "Crear o auditar un script útil para soporte nivel 1/2 con elevación controlada, logs opcionales y salida clara.",
      audience: "técnicos CAU y sistemas", strictness: "publicación / producción", format: "código con comentarios",
      constraints: "no ejecutar acciones destructivas sin confirmación; incluir verificación y rollback si procede", extraVars: "{{entorno}} = Windows corporativo\n{{permisos}} = usuario o administrador según caso",
      noMarkdown: false, phases: false } },

    { id: "t-teams-outlook", label: "M365 Teams/Outlook", category: "systems", state: {
      useCase: "cau", model: "universal", roles: ["administrador-windows", "powershell-expert"],
      loopOn: ["analiza","detecta","prioriza","corrige","verifica","informe"], loopRepeat: 1,
      skills: ["cau-windows","skill-powershell"],
      muletillas: false, muletillasCats: [],
      project: "", type: "incidencia Microsoft 365 en Windows", goal: "Diagnosticar y documentar una incidencia de Office/Teams/Outlook con pasos seguros y verificables.",
      audience: "técnico de sistemas internos", strictness: "alto", format: "informe estructurado",
      constraints: "no romper perfiles; separar acciones de usuario, admin y políticas corporativas", extraVars: "{{producto}} = Office 365 / Teams / Outlook clásico\n{{riesgo}} = entorno Entra ID / Intune",
      noMarkdown: true, phases: true } },

    { id: "t-novel-chapter-score", label: "Puntuar capítulos", category: "writing", state: {
      useCase: "novela", model: "universal", roles: ["editor-literario"],
      loopOn: ["analiza","detecta","prioriza","corrige","informe"], loopRepeat: 1,
      skills: ["skill-editor-literario","anti-muletillas"],
      muletillas: true, muletillasCats: ["repeticiones","tono","naturalidad","voz"],
      project: "", type: "manuscrito por capítulos", goal: "Evaluar cada capítulo con nota, problemas concretos y prioridad de corrección antes de publicar.",
      audience: "autor que prepara versión KDP", strictness: "publicación / producción", format: "tabla comparativa",
      constraints: "puntuar capítulo por capítulo; no suavizar problemas importantes; preservar la voz del autor", extraVars: "{{escala}} = 0 a 10\n{{objetivo_minimo}} = 9/10 por capítulo",
      noMarkdown: false, phases: true } },

    { id: "t-sinopsis-kdp", label: "Sinopsis KDP", category: "writing", state: {
      useCase: "kdp", model: "universal", roles: ["editor-literario", "kdp-expert"],
      loopOn: ["analiza","detecta","corrige","verifica"], loopRepeat: 1,
      skills: ["novela-kdp","copy-landing"],
      muletillas: true, muletillasCats: ["genericas","tono","naturalidad"],
      project: "", type: "sinopsis y ficha de Amazon", goal: "Crear una sinopsis comercial potente, honesta y compatible con el tono real de la novela.",
      audience: "lectores de Amazon KDP", strictness: "alto", format: "texto corregido",
      constraints: "sin spoilers críticos; no vender una novela distinta; evitar clichés de contraportada", extraVars: "{{genero}} = terror / thriller / misterio\n{{longitud}} = corta + larga",
      noMarkdown: false, phases: false } },

    { id: "t-cover-brief", label: "Brief portada", category: "writing", state: {
      useCase: "kdp", model: "universal", roles: ["editor-literario", "product-manager"],
      loopOn: ["analiza","prioriza","informe"], loopRepeat: 1,
      skills: ["novela-kdp","copy-landing"],
      muletillas: false, muletillasCats: [],
      project: "", type: "brief de portada", goal: "Generar un brief visual profesional para portada KDP o wallpaper sin caer en imágenes genéricas.",
      audience: "diseñador, generador de imagen o autor", strictness: "alto", format: "informe estructurado",
      constraints: "definir atmósfera, composición, paleta, tipografía, símbolos y elementos prohibidos", extraVars: "{{formato}} = KDP y wallpaper\n{{estilo}} = oscuro premium",
      noMarkdown: false, phases: true } },

    { id: "t-investor-audit", label: "Auditoría inversor", category: "business", state: {
      useCase: "audit-app", model: "universal", roles: ["cto", "product-manager"],
      loopOn: ["analiza","detecta","prioriza","informe"], loopRepeat: 1,
      skills: ["investor-lens","prompt-quality"],
      muletillas: false, muletillasCats: [],
      project: "", type: "producto digital", goal: "Determinar si el proyecto parece una demo, una herramienta útil o un producto con potencial real.",
      audience: "inversor tecnológico o evaluador de portfolio", strictness: "auditoría brutal", format: "informe estructurado",
      constraints: "decisión final obligatoria: publicar, mejorar, pivotar o descartar", extraVars: "{{monetizacion}} = opcional\n{{moat}} = utilidad, marca o distribución",
      noMarkdown: false, phases: true } },

    { id: "t-privacy-local", label: "Privacidad local", category: "security", state: {
      useCase: "seguridad", model: "universal", roles: ["seguridad", "cto"],
      loopOn: ["analiza","detecta","prioriza","corrige","verifica","informe"], loopRepeat: 1,
      skills: ["legal-safety","security-review","docs-readme"],
      muletillas: false, muletillasCats: [],
      project: "", type: "app local/offline", goal: "Revisar privacidad, almacenamiento local, permisos y avisos para publicar una herramienta sin backend con confianza.",
      audience: "usuarios que suben o procesan archivos sensibles", strictness: "publicación / producción", format: "lista priorizada",
      constraints: "no afirmar cumplimiento legal absoluto; separar riesgo técnico, UX y texto legal mínimo", extraVars: "{{datos}} = archivos locales del usuario\n{{backend}} = no",
      noMarkdown: false, phases: true } },

    { id: "t-prompt-improver", label: "Mejorar un prompt", category: "ai", state: {
      useCase: "documentacion", model: "universal", roles: ["product-manager", "qa"],
      loopOn: ["analiza","detecta","corrige","verifica","informe"], loopRepeat: 1,
      skills: ["prompt-quality","prompt-looping"],
      muletillas: false, muletillasCats: [],
      project: "", type: "prompt existente", goal: "Convertir un prompt confuso o genérico en un workflow profesional, reutilizable y verificable.",
      audience: "usuario que trabaja con Claude, ChatGPT, Gemini, Cursor o Copilot", strictness: "alto", format: "texto corregido",
      constraints: "mantener la intención original; eliminar ambigüedad; separar fases y formato de salida", extraVars: "{{modelo_destino}} = universal\n{{salida}} = versión final lista para pegar",
      noMarkdown: false, phases: true } },

    { id: "t-claude-no-md", label: "Claude sin Markdown", category: "ai", state: {
      useCase: "documentacion", model: "claude", roles: ["cto", "qa"],
      loopOn: ["analiza","detecta","corrige","verifica","informe"], loopRepeat: 1,
      skills: ["claude-project","prompt-quality"],
      muletillas: false, muletillasCats: [],
      project: "", type: "instrucciones para Claude", goal: "Generar instrucciones de trabajo claras para Claude sin Markdown, fáciles de pegar y reutilizar.",
      audience: "usuario profesional de Claude", strictness: "alto", format: "texto corregido",
      constraints: "texto plano, sin almohadillas ni negritas; instrucciones directas y separadas por fases", extraVars: "{{uso}} = Project Instructions o primer mensaje\n{{tono}} = directo y profesional",
      noMarkdown: true, phases: true } },

    { id: "t-api-backend", label: "API / Backend audit", category: "code", state: {
      useCase: "seguridad", model: "universal", roles: ["arquitecto", "seguridad", "qa"],
      loopOn: ["analiza","detecta","prioriza","corrige","verifica","informe"], loopRepeat: 2,
      skills: ["security-review","prompt-looping","docs-readme"],
      muletillas: false, muletillasCats: [],
      project: "", type: "API o backend", goal: "Auditar endpoints, validaciones, errores, autenticación, permisos y documentación antes de producción.",
      audience: "equipo backend y QA", strictness: "auditoría brutal", format: "informe estructurado",
      constraints: "clasificar severidad; no exponer secretos; incluir pruebas de verificación defensivas", extraVars: "{{auth}} = revisar según proyecto\n{{datos_sensibles}} = sí/no",
      noMarkdown: false, phases: true } },

    { id: "t-test-plan", label: "Plan QA completo", category: "qa", state: {
      useCase: "audit-app", model: "universal", roles: ["qa", "product-manager"],
      loopOn: ["analiza","detecta","prioriza","verifica","informe"], loopRepeat: 1,
      skills: ["skill-qa","accessibility-wcag","performance-web"],
      muletillas: false, muletillasCats: [],
      project: "", type: "producto digital", goal: "Crear un plan de pruebas manuales y de regresión que cubra los flujos críticos antes de publicar.",
      audience: "QA, desarrollador y usuario final exigente", strictness: "publicación / producción", format: "tabla comparativa",
      constraints: "cubrir móvil, escritorio, estados vacíos, errores, accesibilidad y doble clic; incluir criterios de aceptación", extraVars: "{{prioridad}} = flujos críticos\n{{evidencia}} = pasos reproducibles",
      noMarkdown: false, phases: true } },

    { id: "t-mobile-ux", label: "Mobile UX extremo", category: "ux", state: {
      useCase: "uxui", model: "universal", roles: ["disenador-uxui", "qa"],
      loopOn: ["analiza","detecta","prioriza","corrige","verifica"], loopRepeat: 1,
      skills: ["ux-premium","accessibility-wcag"],
      muletillas: false, muletillasCats: [],
      project: "", type: "interfaz mobile-first", goal: "Revisar la experiencia móvil como si fuera el uso principal, no una adaptación secundaria.",
      audience: "usuarios móviles", strictness: "auditoría brutal", format: "lista priorizada",
      constraints: "priorizar legibilidad, zonas táctiles, scroll, estados sticky y flujo de una mano", extraVars: "{{viewport}} = 360px a 430px\n{{criterio}} = usuario real en móvil",
      noMarkdown: false, phases: true } },

    { id: "t-brand-404", label: "Marca dark premium", category: "ux", state: {
      useCase: "diseno-web", model: "universal", roles: ["disenador-uxui", "product-manager"],
      loopOn: ["analiza","detecta","prioriza","corrige","informe"], loopRepeat: 1,
      skills: ["ux-premium","copy-landing"],
      muletillas: false, muletillasCats: [],
      project: "", type: "app o landing dark premium", goal: "Elevar la identidad visual oscura a un nivel profesional, elegante y propio, evitando estética genérica de plantilla IA.",
      audience: "visitantes de portfolio y usuarios de la herramienta", strictness: "alto", format: "informe estructurado",
      constraints: "no hacerla hortera; justificar paleta, sombras, jerarquía, microcopy e iconografía", extraVars: "{{estilo}} = dark premium / control center\n{{evitar}} = neones excesivos y clichés",
      noMarkdown: false, phases: true } },

    { id: "t-docs-user-manual", label: "Manual de usuario", category: "docs", state: {
      useCase: "documentacion", model: "universal", roles: ["product-manager", "qa"],
      loopOn: ["analiza","corrige","verifica","informe"], loopRepeat: 1,
      skills: ["docs-readme","prompt-quality"],
      muletillas: false, muletillasCats: [],
      project: "", type: "manual de usuario", goal: "Crear instrucciones claras para que una persona no técnica use la herramienta sin perderse.",
      audience: "usuario final no técnico", strictness: "alto", format: "texto corregido",
      constraints: "paso a paso, capturas opcionales descritas, errores frecuentes y cómo resolverlos", extraVars: "{{tono}} = claro y directo\n{{nivel_usuario}} = principiante",
      noMarkdown: false, phases: true } },

    { id: "t-changelog-audit", label: "Changelog limpio", category: "docs", state: {
      useCase: "documentacion", model: "universal", roles: ["qa", "product-manager"],
      loopOn: ["analiza","detecta","corrige","informe"], loopRepeat: 1,
      skills: ["release-manager","docs-readme"],
      muletillas: false, muletillasCats: [],
      project: "", type: "CHANGELOG.md", goal: "Ordenar cambios de versión de forma profesional y útil para GitHub.",
      audience: "usuarios y mantenedores", strictness: "estándar", format: "texto corregido",
      constraints: "seguir secciones Added, Changed, Fixed, Security y Known Issues cuando proceda", extraVars: "{{version}} = vX.Y.Z\n{{fecha}} = AAAA-MM-DD",
      noMarkdown: false, phases: false } }
  );


  TEMPLATES.push(
    { id: "t-master-multiai", label: "Prompt maestro multi-IA", category: "ai", state: {
      useCase: "documentacion", model: "universal", roles: ["cto", "arquitecto", "qa"],
      loopOn: ["analiza","detecta","prioriza","corrige","verifica","repite","informe"], loopRepeat: 2,
      skills: ["prompt-quality","claude-project","prompt-looping","docs-readme"],
      muletillas: false, muletillasCats: [],
      project: "", type: "prompt maestro reutilizable", goal: "Crear un prompt maestro compatible con Claude, ChatGPT, Gemini, Cursor y Copilot, claro, modular y reutilizable.",
      audience: "usuario profesional que trabaja con varios modelos", strictness: "publicación / producción", format: "informe estructurado",
      constraints: "evitar instrucciones contradictorias; separar rol, contexto, proceso, verificación y formato", extraVars: "{{modelos}} = Claude, ChatGPT, Gemini, Cursor, Copilot\n{{uso}} = auditoría, escritura, código o negocio",
      noMarkdown: false, phases: true } },

    { id: "t-antigravity-novel", label: "Antigravity novela", category: "writing", state: {
      useCase: "novela", model: "gemini", roles: ["editor-literario"],
      loopOn: ["analiza","detecta","prioriza","corrige","verifica","informe"], loopRepeat: 1,
      skills: ["skill-editor-literario","anti-muletillas","prompt-quality"],
      muletillas: true, muletillasCats: ["repeticiones","tono","naturalidad","voz"],
      project: "", type: "novela en Antigravity/Gemini", goal: "Diseñar un flujo de revisión capítulo por capítulo para mejorar prosa, ritmo, coherencia y naturalidad sin perder la voz del autor.",
      audience: "autor que prepara una versión publicable", strictness: "publicación / producción", format: "informe estructurado",
      constraints: "no reescribir la novela entera; trabajar por capítulos; separar diagnóstico, corrección y checklist", extraVars: "{{capitulo}} = número/título\n{{genero}} = terror, thriller, misterio u otro\n{{objetivo_kdp}} = sí/no",
      noMarkdown: false, phases: true } },

    { id: "t-kdp-launch", label: "Lanzamiento KDP", category: "writing", state: {
      useCase: "kdp", model: "universal", roles: ["editor-literario", "kdp-expert", "product-manager"],
      loopOn: ["analiza","detecta","prioriza","corrige","verifica","informe"], loopRepeat: 1,
      skills: ["novela-kdp","copy-landing","release-manager"],
      muletillas: true, muletillasCats: ["genericas","tono","naturalidad"],
      project: "", type: "lanzamiento de novela en Amazon KDP", goal: "Preparar checklist de publicación, sinopsis, metadatos, riesgos de rechazo y plan de lanzamiento mínimo viable.",
      audience: "lectores de Amazon y autor autopublicado", strictness: "publicación / producción", format: "lista priorizada",
      constraints: "no prometer ventas; separar calidad editorial, ficha comercial, portada, precio y publicación", extraVars: "{{formato}} = ebook / tapa blanda\n{{fecha_lanzamiento}} = por definir",
      noMarkdown: false, phases: true } },

    { id: "t-github-upload-clean", label: "Limpieza subida GitHub", category: "github", state: {
      useCase: "github-ready", model: "universal", roles: ["arquitecto", "qa"],
      loopOn: ["analiza","detecta","prioriza","corrige","verifica","informe"], loopRepeat: 1,
      skills: ["github-pages","release-manager","docs-readme"],
      muletillas: false, muletillasCats: [],
      project: "", type: "paquete ZIP para GitHub Pages", goal: "Reducir el proyecto a una estructura limpia que pueda subirse desde la web de GitHub sin errores de commit ni exceso de archivos.",
      audience: "usuario que publica desde navegador", strictness: "alto", format: "lista priorizada",
      constraints: "eliminar duplicados, builds innecesarios, carpetas pesadas, rutas problemáticas y archivos ocultos", extraVars: "{{limite}} = menos de 100 archivos si se sube desde web\n{{deploy}} = GitHub Pages",
      noMarkdown: true, phases: true } },

    { id: "t-intune-autopilot", label: "Intune / Autopilot", category: "systems", state: {
      useCase: "cau", model: "universal", roles: ["administrador-windows", "powershell-expert", "seguridad"],
      loopOn: ["analiza","detecta","prioriza","corrige","verifica","informe"], loopRepeat: 1,
      skills: ["cau-windows","skill-powershell","security-review"],
      muletillas: false, muletillasCats: [],
      project: "", type: "incidencia Windows Entra ID / Intune / Autopilot", goal: "Diagnosticar una incidencia en equipo corporativo separando usuario, dispositivo, políticas, Office, Teams y registro.",
      audience: "CAU, sistemas internos y administración endpoint", strictness: "alto", format: "informe estructurado",
      constraints: "no proponer acciones destructivas; separar pruebas sin admin, con admin y cambios de política", extraVars: "{{tenant}} = corporativo\n{{equipo}} = Windows 11\n{{riesgo}} = producción",
      noMarkdown: true, phases: true } },

    { id: "t-mobile-regression", label: "Regresión móvil", category: "qa", state: {
      useCase: "audit-app", model: "universal", roles: ["qa", "disenador-uxui"],
      loopOn: ["analiza","detecta","prioriza","verifica","informe"], loopRepeat: 1,
      skills: ["skill-qa","accessibility-wcag","ux-premium","performance-web"],
      muletillas: false, muletillasCats: [],
      project: "", type: "web app responsive", goal: "Crear una matriz de pruebas móviles para detectar desbordes, botones inaccesibles, scroll roto, overlays bloqueados y textos cortados.",
      audience: "QA y propietario del producto", strictness: "auditoría brutal", format: "tabla comparativa",
      constraints: "cubrir 320, 360, 390, 430, tablet y escritorio; incluir pasos y resultado esperado", extraVars: "{{navegadores}} = Chrome, Edge, Safari móvil\n{{prueba}} = manual reproducible",
      noMarkdown: false, phases: true } },

    { id: "t-client-brief-web", label: "Brief web cliente", category: "marketing", state: {
      useCase: "diseno-web", model: "universal", roles: ["product-manager", "disenador-uxui"],
      loopOn: ["analiza","prioriza","corrige","informe"], loopRepeat: 1,
      skills: ["copy-landing","ux-premium","seo-metadata"],
      muletillas: false, muletillasCats: [],
      project: "", type: "brief para web profesional", goal: "Convertir una idea difusa en un brief de landing con estructura, secciones, tono, CTA, audiencia y criterios de diseño.",
      audience: "cliente o desarrollador que va a construir la web", strictness: "alto", format: "informe estructurado",
      constraints: "hacer preguntas solo si son imprescindibles; proponer una primera versión accionable", extraVars: "{{sector}} = por definir\n{{cta}} = contacto, compra o descarga",
      noMarkdown: false, phases: true } },

    { id: "t-monetization-sprint", label: "Sprint monetización", category: "business", state: {
      useCase: "marketing", model: "universal", roles: ["product-manager", "cto"],
      loopOn: ["analiza","detecta","prioriza","informe"], loopRepeat: 1,
      skills: ["investor-lens","copy-landing","prompt-quality"],
      muletillas: false, muletillasCats: [],
      project: "", type: "microproducto o app de portfolio", goal: "Encontrar una oferta simple y vendible a partir de una app, habilidad o repositorio existente.",
      audience: "posibles compradores o usuarios profesionales", strictness: "auditoría brutal", format: "lista priorizada",
      constraints: "cero inversión inicial; proponer ofertas manuales validables en 48 horas", extraVars: "{{nicho}} = por definir\n{{capital}} = cero\n{{tiempo}} = fin de semana",
      noMarkdown: false, phases: true } },

    { id: "t-ai-text-humanize", label: "Humanizar texto IA", category: "writing", state: {
      useCase: "muletillas", model: "universal", roles: ["editor-literario"],
      loopOn: ["analiza","detecta","corrige","verifica"], loopRepeat: 1,
      skills: ["anti-muletillas","prompt-quality"],
      muletillas: true, muletillasCats: ["repeticiones","genericas","tono","naturalidad","voz"],
      project: "", type: "texto generado o asistido por IA", goal: "Eliminar formulaciones artificiales, frases de plantilla y ritmo plano sin cambiar el sentido del texto.",
      audience: "lectores humanos del texto final", strictness: "alto", format: "texto corregido",
      constraints: "no añadir información inventada; conservar intención, tono y longitud aproximada", extraVars: "{{tono_original}} = conservar\n{{nivel_cambio}} = quirúrgico",
      noMarkdown: false, phases: false } },

    { id: "t-webapp-commercial", label: "App comercial 9.5", category: "business", state: {
      useCase: "audit-app", model: "universal", roles: ["cto", "product-manager", "qa", "disenador-uxui"],
      loopOn: ["analiza","detecta","prioriza","corrige","verifica","repite","informe"], loopRepeat: 2,
      skills: ["investor-lens","ux-premium","performance-web","accessibility-wcag","docs-readme"],
      muletillas: false, muletillasCats: [],
      project: "", type: "web app publicable", goal: "Evaluar si la app está cerca de producto comercial real y qué falta para superar 9,5/10.",
      audience: "usuario final exigente, portfolio e inversor", strictness: "auditoría brutal", format: "informe estructurado",
      constraints: "separar bugs críticos, mejoras comerciales, deuda técnica y decisiones de producto", extraVars: "{{objetivo}} = GitHub-ready + valor comercial\n{{nota_minima}} = 9.5/10",
      noMarkdown: false, phases: true } }
  );

  const TEMPLATE_CATEGORIES = [
    { id: "all", label: "Todas" },
    { id: "ai", label: "IA / prompts" },
    { id: "web", label: "Web / PWA" },
    { id: "github", label: "GitHub" },
    { id: "code", label: "Código" },
    { id: "systems", label: "CAU / sistemas" },
    { id: "writing", label: "Novelas / KDP" },
    { id: "security", label: "Seguridad" },
    { id: "ux", label: "UX / marca" },
    { id: "marketing", label: "Marketing" },
    { id: "qa", label: "QA" },
    { id: "docs", label: "Documentación" },
    { id: "business", label: "Negocio" }
  ];

  const TEMPLATE_CATEGORY_BY_ID = {
    "t-audit": "web",
    "t-kdp": "writing",
    "t-muletillas": "writing",
    "t-github": "github",
    "t-powershell": "systems",
    "t-uxui": "ux",
    "t-claude-skill": "ai",
    "t-claude-code": "code",
    "t-security-audit": "security",
    "t-refactor": "code",
    "t-novela-review": "writing",
    "t-cau-diagnostico": "systems",
    "t-diseno-premium": "ux",
    "t-informe": "business"
  };

  function getTemplateCategory(tpl) {
    return tpl.category || TEMPLATE_CATEGORY_BY_ID[tpl.id] || "ai";
  }

  function getTemplateSearchText(tpl) {
    const s = tpl.state || {};
    return [tpl.label, tpl.id, getTemplateCategory(tpl), s.useCase, s.model, (s.roles || []).join(" "), (s.skills || []).join(" "), s.type, s.goal, s.audience, s.constraints, s.extraVars].filter(Boolean).join(" ").toLowerCase();
  }

  // Onboarding quick-starts: "¿Qué quieres construir hoy?" each maps to a
  // real template so the first action a new operator takes produces a
  // complete, usable prompt — not an empty form.
  const QUICKSTARTS = [
    { id: "app",      label: "Auditar una app",     glyph: "AP", template: "t-audit" },
    { id: "novela",   label: "Revisar una novela",  glyph: "NV", template: "t-novela-review" },
    { id: "auditoria",label: "Auditoría de seguridad", glyph: "SEC", template: "t-security-audit" },
    { id: "bugfix",   label: "Arreglar bugs",       glyph: "BUG", template: "t-refactor" },
    { id: "github",   label: "Dejarlo listo para GitHub", glyph: "GH", template: "t-github" }
  ];

  const THEMES = [
    { id: "cian",    label: "Nexus",   themeColor: "#0B0E13" },
    { id: "oro",     label: "Oro",     themeColor: "#12100A" },
    { id: "rojo",    label: "Inferno", themeColor: "#120909" },
    { id: "noir",    label: "Noir",    themeColor: "#080A0D" },
    { id: "violeta", label: "Violeta", themeColor: "#0D0A18" },
    { id: "bosque",  label: "Matrix",  themeColor: "#06110B" },
    { id: "hielo",   label: "Ártico",  themeColor: "#07111A" }
  ];

  /* ------------------------------------------------------------------ */
  /* 2. STATE                                                            */
  /* ------------------------------------------------------------------ */

  const state = {
    useCase: null,
    model: null,
    roles: [],
    skills: [],
    loop: DEFAULT_LOOP.map(s => ({ ...s })), // working copy, order matters
    loopRepeat: 1,
    muletillasOn: false,
    muletillasCats: [],
    vars: { project: "", type: "", goal: "", audience: "", strictness: "auditoría brutal", format: "informe estructurado", constraints: "", extraVars: "" },
    noMarkdown: false,
    phases: true,
    templateSearch: "",
    templateCategory: "all"
  };

  const HISTORY_KEY = "promptforge404.history";
  const CUSTOM_LOOPS_KEY = "promptforge404.customLoops";
  const THEME_KEY = "promptforge404.theme";
  const ONBOARDED_KEY = "promptforge404.onboarded";

  /* ------------------------------------------------------------------ */
  /* 3. RENDER                                                           */
  /* ------------------------------------------------------------------ */

  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));

  function renderCaseGrid() {
    const el = $("#caseGrid");
    el.innerHTML = USE_CASES.map(c => `
      <button type="button" class="option-card${state.useCase === c.id ? " is-selected" : ""}" data-case="${c.id}" aria-pressed="${state.useCase === c.id}">
        <span class="option-card__glyph">${escapeHtml(c.glyph || "")}</span>
        <span class="option-card__label">${c.label}</span>
        <span class="option-card__desc">${c.desc}</span>
      </button>`).join("");
  }

  function renderModelGrid() {
    const el = $("#modelGrid");
    el.innerHTML = MODELS.map(m => `
      <button type="button" class="option-card${state.model === m.id ? " is-selected" : ""}" data-model="${m.id}" aria-pressed="${state.model === m.id}">
        <span class="option-card__glyph">${escapeHtml(m.glyph || "")}</span>
        <span class="option-card__label">${m.label}</span>
        <span class="option-card__desc">${m.desc}</span>
      </button>`).join("");
  }

  function renderRoleGrid() {
    const el = $("#roleGrid");
    el.innerHTML = ROLES.map(r => `
      <button type="button" class="option-card${state.roles.includes(r.id) ? " is-selected" : ""}" data-role="${r.id}" aria-pressed="${state.roles.includes(r.id)}">
        <span class="option-card__glyph">${escapeHtml(r.glyph || "")}</span>
        <span class="option-card__label">${r.label}</span>
      </button>`).join("");
  }



  function renderSkillGrid() {
    const el = $("#skillGrid");
    if (!el) return;
    el.innerHTML = SKILLS.map(s => `
      <div class="option-card skill-card${state.skills.includes(s.id) ? " is-selected" : ""}" data-skill="${s.id}" role="button" tabindex="0" aria-pressed="${state.skills.includes(s.id)}">
        <span class="option-card__glyph">${escapeHtml(s.glyph || "")}</span>
        <span class="option-card__label">${s.label}</span>
        <span class="option-card__desc">${s.desc}</span>
        <button type="button" class="skill-card__export" data-skill-export="${s.id}" title="Exportar esta skill como .md" aria-label="Exportar skill ${s.label} como Markdown">⭳</button>
      </div>`).join("");
  }

  function renderLoopList() {
    const el = $("#loopList");
    el.innerHTML = state.loop.map((step, i) => `
      <li class="loop-item${step.on ? "" : " is-off"}" data-loop-id="${step.id}" draggable="true">
        <span class="loop-item__grip" aria-hidden="true">⠿</span>
        <span class="loop-item__order">${step.on ? i + 1 : "–"}</span>
        <label class="loop-item__label" style="display:flex;align-items:center;gap:8px;cursor:pointer;">
          <input type="checkbox" data-loop-toggle="${step.id}" ${step.on ? "checked" : ""} class="loop-item__checkbox">
          <span>${escapeHtml(step.label)}${step.custom ? '<em class="loop-item__tag">personalizado</em>' : ""}</span>
        </label>
        <span class="loop-item__moves">
          <button type="button" data-loop-up="${step.id}" title="Subir" ${i === 0 ? "disabled" : ""}>▲</button>
          <button type="button" data-loop-down="${step.id}" title="Bajar" ${i === state.loop.length - 1 ? "disabled" : ""}>▼</button>
          <button type="button" class="loop-item__delete" data-loop-delete="${step.id}" title="Quitar paso">✕</button>
        </span>
      </li>`).join("");
  }

  function renderCustomLoopsList() {
    const el = $("#customLoopsList");
    if (!el) return;
    const loops = readCustomLoops();
    if (!loops.length) {
      el.innerHTML = `<li class="history-empty">Aún no has guardado ningún loop.</li>`;
      return;
    }
    el.innerHTML = loops.map(l => `
      <li class="saved-loop">
        <span class="saved-loop__name">${escapeHtml(l.name)}</span>
        <span class="saved-loop__meta">${l.steps.filter(s => s.on).length} pasos activos</span>
        <span class="saved-loop__row">
          <button type="button" class="btn" data-load-loop="${l.id}">Cargar</button>
          <button type="button" class="btn btn--danger" data-delete-loop="${l.id}">Eliminar</button>
        </span>
      </li>`).join("");
  }

  function renderMuletillasList() {
    const el = $("#muletillasList");
    const disabledAttr = state.muletillasOn ? "" : "disabled";
    el.innerHTML = MULETILLAS_CATEGORIES.map(c => `
      <label>
        <input type="checkbox" data-muletilla="${c.id}" ${state.muletillasCats.includes(c.id) ? "checked" : ""} ${disabledAttr}>
        <span>${c.label}</span>
      </label>`).join("");
    // Real disabled state (not just dimmed) so keyboard/screen-reader users
    // can't toggle categories that don't apply while the module is off.
    el.style.opacity = state.muletillasOn ? "1" : "0.55";
  }

  /* ---- Onboarding: "¿Qué quieres construir hoy?" ---- */
  function renderOnboarding() {
    const el = $("#onboardingGrid");
    if (!el) return;
    el.innerHTML = QUICKSTARTS.map(q => `
      <button type="button" class="quickstart-card" data-quickstart="${q.id}">
        <span class="option-card__glyph">${escapeHtml(q.glyph)}</span>
        <span class="option-card__label">${escapeHtml(q.label)}</span>
      </button>`).join("");
  }
  function openOnboarding() {
    $("#onboarding").hidden = false;
  }
  function closeOnboarding(persist) {
    $("#onboarding").hidden = true;
    if (persist) {
      try { localStorage.setItem(ONBOARDED_KEY, "1"); } catch (e) { /* non-fatal */ }
    }
  }
  function applyQuickstart(id) {
    const q = QUICKSTARTS.find(x => x.id === id);
    if (!q) return;
    applyTemplate(q.template);
    closeOnboarding(true);
    activateTab("output");
  }

  function openHelp() {
    const modal = $("#helpModal");
    if (modal) modal.hidden = false;
  }
  function closeHelp() {
    const modal = $("#helpModal");
    if (modal) modal.hidden = true;
  }

  /* ---- Skin switcher: modern visual skins, with safe fallback ---- */
  function getThemeMeta(id) {
    return THEMES.find(t => t.id === id) || THEMES[0];
  }
  function getCurrentThemeId() {
    return document.documentElement.getAttribute("data-theme") || "cian";
  }
  function applyThemeColor(id) {
    const meta = getThemeMeta(id);
    const tag = document.querySelector('meta[name="theme-color"]');
    if (tag) tag.setAttribute("content", meta.themeColor || "#0B0E13");
  }
  function renderThemeSwitcher() {
    const el = $("#themeSwitcher");
    if (!el) return;
    const current = getThemeMeta(getCurrentThemeId()).id;
    el.innerHTML = THEMES.map(t => `
      <button type="button" class="theme-swatch theme-swatch--${t.id}${current === t.id ? " is-active" : ""}"
        data-theme-set="${t.id}" title="Skin ${t.label}" aria-label="Skin ${t.label}" aria-pressed="${current === t.id}">
        <span class="theme-swatch__dot" aria-hidden="true"></span>
        <span class="theme-swatch__text">${escapeHtml(t.label)}</span>
      </button>`).join("");
  }
  function setTheme(id) {
    const theme = getThemeMeta(id);
    document.documentElement.setAttribute("data-theme", theme.id === "cian" ? "" : theme.id);
    applyThemeColor(theme.id);
    try { localStorage.setItem(THEME_KEY, theme.id); } catch (e) { /* non-fatal */ }
    renderThemeSwitcher();
  }
  function loadTheme() {
    let saved = "cian";
    try { saved = localStorage.getItem(THEME_KEY) || "cian"; } catch (e) { /* non-fatal */ }
    const theme = getThemeMeta(saved);
    document.documentElement.setAttribute("data-theme", theme.id === "cian" ? "" : theme.id);
    applyThemeColor(theme.id);
  }

  /* ---- Stats strip: quick "control center" readout ---- */
  function renderStats() {
    const el = $("#statsStrip");
    if (!el) return;
    const histCount = readHistory().length;
    el.innerHTML = `
      <span class="stat"><strong>${TEMPLATES.length}</strong> plantillas</span>
      <span class="stat"><strong>${SKILLS.length}</strong> skills</span>
      <span class="stat"><strong>${histCount}</strong> guardados</span>
    `;
  }

  function renderTemplateControls() {
    const cat = $("#templateCategory");
    if (!cat) return;
    cat.innerHTML = TEMPLATE_CATEGORIES.map(c => `<option value="${c.id}">${escapeHtml(c.label)}</option>`).join("");
    cat.value = state.templateCategory || "all";
    const search = $("#templateSearch");
    if (search) search.value = state.templateSearch || "";
  }

  function getFilteredTemplates() {
    const q = (state.templateSearch || "").trim().toLowerCase();
    const category = state.templateCategory || "all";
    return TEMPLATES.filter(t => {
      const okCat = category === "all" || getTemplateCategory(t) === category;
      const okSearch = !q || getTemplateSearchText(t).includes(q);
      return okCat && okSearch;
    });
  }

  function renderTemplateChips() {
    const el = $("#templateChips");
    const count = $("#templateCount");
    const list = getFilteredTemplates();
    if (count) count.textContent = `${list.length}/${TEMPLATES.length} plantillas`;
    el.innerHTML = list.length
      ? list.map(t => `<button type="button" class="chip" data-template="${t.id}" title="${escapeHtml((TEMPLATE_CATEGORIES.find(c => c.id === getTemplateCategory(t)) || {}).label || "")}">${escapeHtml(t.label)}</button>`).join("")
      : `<span class="template-empty">No hay plantillas para ese filtro.</span>`;
  }

  function updateLeds() {
    setLed("case", !!state.useCase);
    setLed("model", !!state.model);
    setLed("role", state.roles.length > 0);
    setLed("loop", state.loop.some(s => s.on));
    setLed("skill", state.skills.length > 0);
  }
  function setLed(name, isOn) {
    const led = $(`.led[data-led="${name}"]`);
    if (led) led.classList.toggle("is-on", isOn);
  }

  function updateHints() {
    $("#hintCase").textContent = state.useCase ? "✓ definido" : "obligatorio";
    $("#hintCase").classList.toggle("is-done", !!state.useCase);
    $("#hintModel").textContent = state.model ? "✓ definido" : "obligatorio";
    $("#hintModel").classList.toggle("is-done", !!state.model);
    $("#hintRole").textContent = state.roles.length ? `✓ ${state.roles.length} seleccionado(s)` : "elige 1 o más";
    $("#hintRole").classList.toggle("is-done", state.roles.length > 0);
    const activeSteps = state.loop.filter(s => s.on).length;
    $("#hintLoop").textContent = activeSteps ? `✓ ${activeSteps} fases activas` : "opcional";
    $("#hintLoop").classList.toggle("is-done", activeSteps > 0);
    const hintSkill = $("#hintSkill");
    if (hintSkill) {
      hintSkill.textContent = state.skills.length ? `✓ ${state.skills.length} skill(s)` : "opcional";
      hintSkill.classList.toggle("is-done", state.skills.length > 0);
    }
    $("#hintMuletillas").textContent = state.muletillasOn ? "✓ activo" : "opcional";
    $("#hintMuletillas").classList.toggle("is-done", state.muletillasOn);
  }

  function renderAll() {
    renderCaseGrid();
    renderModelGrid();
    renderRoleGrid();
    renderSkillGrid();
    renderLoopList();
    renderCustomLoopsList();
    renderMuletillasList();
    updateLeds();
    updateHints();
    renderStats();
    refreshOutput();
  }

  /* ------------------------------------------------------------------ */
  /* 4. PROMPT GENERATOR                                                 */
  /* ------------------------------------------------------------------ */

  function heading(text, index, total) {
    const label = state.phases ? `FASE ${index} — ${text}` : text;
    return state.noMarkdown ? label.toUpperCase() + ":" : `## ${label}`;
  }

  function bullet(text) {
    return state.noMarkdown ? `• ${text}` : `- ${text}`;
  }

  function parseExtraVars(raw) {
    return String(raw || "")
      .split(/\r?\n/)
      .map(line => line.trim())
      .filter(Boolean)
      .map(line => {
        const idx = line.indexOf("=");
        if (idx === -1) return { key: line, value: "" };
        return { key: line.slice(0, idx).trim(), value: line.slice(idx + 1).trim() };
      })
      .filter(item => item.key);
  }

  function buildBlocks() {
    const blocks = [];
    const caseData = USE_CASES.find(c => c.id === state.useCase);
    const modelData = MODELS.find(m => m.id === state.model);
    const v = state.vars;

    // FASE 0 — Rol y contexto
    const roleLines = [];
    if (state.roles.length) {
      const voices = state.roles
        .map(id => ROLES.find(r => r.id === id))
        .filter(Boolean)
        .map(r => r.voice);
      if (voices.length) roleLines.push(`Actúa simultáneamente como ${voices.join("; y como ")}.`);
      roleLines.push("Combina estos puntos de vista en cada respuesta: no elijas uno solo, cruza sus criterios.");
    }
    if (v.project) roleLines.push(`Proyecto: ${v.project}${v.type ? ` (${v.type})` : ""}.`);
    if (v.goal) roleLines.push(`Objetivo de este trabajo: ${v.goal}`);
    if (v.audience) roleLines.push(`Público al que sirve el resultado: ${v.audience}.`);
    roleLines.push(`Nivel de exigencia solicitado: ${v.strictness}.`);
    blocks.push({ title: "Rol y contexto", lines: roleLines });

    const extraVars = parseExtraVars(v.extraVars);
    if (extraVars.length) {
      blocks.push({
        title: "Variables inteligentes",
        lines: extraVars.map(item => bullet(`${item.key} = ${item.value}`))
      });
    }

    // FASE — Caso de uso
    if (caseData) {
      blocks.push({ title: `Enfoque: ${caseData.label}`, lines: caseData.focus.map(bullet) });
    }



    // FASE — Skills reutilizables
    const selectedSkills = SKILLS.filter(s => state.skills.includes(s.id));
    if (selectedSkills.length) {
      const lines = [];
      lines.push("Integra estas skills como módulos de trabajo reutilizables. No las menciones como adorno: aplícalas en el análisis, la corrección y la verificación.");
      selectedSkills.forEach(skill => {
        lines.push("");
        lines.push(`${skill.label}:`);
        skill.instructions.forEach(inst => lines.push(bullet(inst)));
      });
      if (state.model === "claude") {
        lines.push("");
        lines.push("Si este bloque se usa en Claude, debe funcionar como instrucción persistente de proyecto: estable, clara, reutilizable y sin depender de contexto externo no proporcionado.");
      }
      blocks.push({ title: "Skills reutilizables", lines });
    }

    // FASE — Loop de trabajo
    const activeLoop = state.loop.filter(s => s.on);
    if (activeLoop.length) {
      const loopLines = activeLoop.map((s, i) => bullet(`${i + 1}. ${s.label} — ${s.desc}`));
      if (state.loopRepeat > 1) {
        loopLines.push("");
        loopLines.push(`Repite este ciclo completo ${state.loopRepeat} veces, o hasta agotar hallazgos si eso ocurre antes.`);
        loopLines.push("En cada repetición, indica explícitamente qué ha cambiado respecto a la anterior.");
      }
      blocks.push({ title: "Loop de trabajo", lines: loopLines });
    }

    // FASE — Anti-muletillas
    if (state.muletillasOn) {
      const cats = MULETILLAS_CATEGORIES.filter(c => state.muletillasCats.includes(c.id));
      const lines = [
        "Esta revisión es editorial, no forense: no afirmes que un texto \"es IA\" ni dicho porcentaje de probabilidad.",
        "Señala únicamente patrones de escritura poco natural y propone una alternativa concreta para cada uno.",
        ...(cats.length ? cats.map(c => bullet(`Revisa especialmente: ${c.label.toLowerCase()}.`)) : [])
      ];
      blocks.push({ title: "Revisión anti-muletillas IA", lines });
    }

    // FASE — Formato del modelo destino
    if (modelData) {
      blocks.push({ title: `Formato para ${modelData.label}`, lines: [modelData.note] });
    }

    // FASE — Restricciones
    if (v.constraints) {
      blocks.push({ title: "Restricciones", lines: [v.constraints] });
    }

    // FASE — Entrega final
    const deliveryLines = [`Entrega el resultado en formato: ${v.format}.`];
    deliveryLines.push("No des rodeos ni resumas lo obvio: ve directo a los hallazgos, decisiones y siguientes pasos.");
    deliveryLines.push("Si algo no está claro en el material de entrada, dilo explícitamente en vez de asumirlo.");
    blocks.push({ title: "Entrega final", lines: deliveryLines });

    return blocks;
  }

  function generatePrompt() {
    if (!state.useCase && !state.model && !state.roles.length && !state.skills.length) {
      return null; // nothing configured yet
    }
    const blocks = buildBlocks();
    const out = [];
    blocks.forEach((b, i) => {
      out.push(heading(b.title, i, blocks.length));
      out.push(...b.lines.filter(l => l !== undefined));
      out.push("");
    });
    return out.join("\n").trim() + "\n";
  }

  function refreshOutput() {
    const text = generatePrompt();
    const outEl = $("#output");
    const dot = $("#outputDot");
    if (!text) {
      outEl.textContent = "// Configura el forge a la izquierda para generar tu prompt.\n// El resultado aparecerá aquí en tiempo real.";
      $("#charCount").textContent = "0 caracteres";
      if (dot) dot.hidden = true;
      renderVerifier(null);
      return;
    }
    outEl.textContent = text;
    $("#charCount").textContent = `${text.length} caracteres`;
    if (dot) dot.hidden = $("#tabOutput").classList.contains("is-active");
    renderVerifier(text);
  }

  /* ------------------------------------------------------------------ */
  /* Verificador de prompt: puntuación + avisos accionables              */
  /* No pretende ser un juicio objetivo — es una lista de comprobación   */
  /* rápida de los puntos que sueles necesitar en un buen prompt.        */
  /* ------------------------------------------------------------------ */

  const GENERIC_GOAL_PATTERNS = [
    /^mejorar(lo)?$/i, /^que quede bien$/i, /^hacerlo mejor$/i,
    /^optimizar(lo)?$/i, /^arreglar(lo)?$/i, /^revisar(lo)?$/i
  ];

  function verifyPrompt() {
    let score = 10;
    const warnings = [];
    const v = state.vars;

    if (!state.useCase) { score -= 2.5; warnings.push("Falta caso de uso: sin él, el prompt no tiene un enfoque claro."); }
    if (!state.model) { score -= 1; warnings.push("Falta modelo destino: el formato no está ajustado a ningún asistente en concreto."); }
    if (!state.roles.length) { score -= 1; warnings.push("Sin rol asignado: el prompt no le pide al modelo adoptar ningún punto de vista experto."); }

    const goal = (v.goal || "").trim();
    if (!goal) {
      score -= 2.5; warnings.push("Falta objetivo: di explícitamente qué debe conseguir este trabajo.");
    } else if (goal.length < 15 || GENERIC_GOAL_PATTERNS.some(p => p.test(goal))) {
      score -= 1.5; warnings.push("El objetivo es demasiado genérico: sé más concreto sobre qué \"mejor\" significa aquí.");
    }

    if (!v.format) { score -= 1; warnings.push("Falta formato de salida: indica en qué forma quieres el resultado."); }
    if (!(v.constraints || "").trim()) { score -= 0.5; warnings.push("Sin restricciones definidas: útil para evitar que el modelo reescriba de más o de menos."); }
    if (!state.loop.some(s => s.on)) { score -= 0.5; warnings.push("Sin loop de trabajo activo: opcional, pero ayuda a que el modelo no se quede en un solo pase."); }
    if (!state.skills.length) { score -= 0.4; warnings.push("Sin skills seleccionadas: añade módulos reutilizables para que el prompt sea más consistente."); }
    if (!parseExtraVars(v.extraVars).length) { score -= 0.2; warnings.push("Sin variables inteligentes: opcional, pero ayuda a reutilizar el prompt entre proyectos."); }
    if (!(v.project || "").trim()) { score -= 0.3; warnings.push("Sin nombre de proyecto: opcional, pero da contexto útil en cada respuesta."); }

    score = Math.max(0, Math.min(10, Math.round(score * 10) / 10));
    return { score, warnings };
  }

  function renderVerifier(text) {
    const box = $("#verifier");
    if (!box) return;
    if (!text) {
      box.innerHTML = `<p class="verifier__empty">El verificador se activa en cuanto empieces a configurar el forge.</p>`;
      return;
    }
    const { score, warnings } = verifyPrompt();
    const tier = score >= 8.5 ? "good" : score >= 6 ? "mid" : "low";
    box.innerHTML = `
      <div class="verifier__score verifier__score--${tier}">
        <span class="verifier__number">${score.toFixed(1)}</span><span class="verifier__max">/10</span>
      </div>
      <div class="verifier__body">
        ${warnings.length
          ? `<ul class="verifier__warnings">${warnings.map(w => `<li>${escapeHtml(w)}</li>`).join("")}</ul>`
          : `<p class="verifier__ok">Sin avisos: el prompt cubre los puntos clave de rol, objetivo, formato y restricciones.</p>`}
      </div>`;
  }

  /* ------------------------------------------------------------------ */
  /* 5. ACTIONS                                                          */
  /* ------------------------------------------------------------------ */

  function flashStatus(msg) {
    const el = $("#actionStatus");
    el.textContent = msg;
    clearTimeout(flashStatus._t);
    flashStatus._t = setTimeout(() => { el.textContent = ""; }, 2600);
  }

  function currentPromptOrWarn() {
    const text = generatePrompt();
    if (!text) {
      flashStatus("Selecciona al menos un caso, modelo, rol o skill antes de generar el prompt.");
      return null;
    }
    return text;
  }

  function downloadFile(filename, content, mime) {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  function slug(text) {
    return (text || "prompt")
      .toLowerCase()
      .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "") || "prompt";
  }

  function readHistory() {
    try {
      return JSON.parse(localStorage.getItem(HISTORY_KEY)) || [];
    } catch (e) {
      return [];
    }
  }
  function writeHistory(list) {
    try {
      localStorage.setItem(HISTORY_KEY, JSON.stringify(list));
    } catch (e) {
      flashStatus("No se pudo guardar: almacenamiento local no disponible.");
    }
  }

  /* ---- Custom loops (loop editor: save/load reusable step sequences) ---- */
  function readCustomLoops() {
    try {
      return JSON.parse(localStorage.getItem(CUSTOM_LOOPS_KEY)) || [];
    } catch (e) {
      return [];
    }
  }
  function writeCustomLoops(list) {
    try {
      localStorage.setItem(CUSTOM_LOOPS_KEY, JSON.stringify(list));
    } catch (e) {
      flashStatus("No se pudo guardar el loop: almacenamiento local no disponible.");
    }
  }
  function saveCurrentLoopAs(name) {
    const clean = (name || "").trim();
    if (!clean) { flashStatus("Ponle un nombre al loop antes de guardarlo."); return; }
    const loops = readCustomLoops();
    loops.unshift({ id: `loop-${Date.now()}`, name: clean, steps: JSON.parse(JSON.stringify(state.loop)), repeat: state.loopRepeat });
    writeCustomLoops(loops.slice(0, 30));
    renderCustomLoopsList();
    flashStatus(`Loop guardado: ${clean}`);
  }
  function loadCustomLoop(id) {
    const loop = readCustomLoops().find(l => l.id === id);
    if (!loop) return;
    state.loop = loop.steps.map(s => ({ ...s }));
    state.loopRepeat = loop.repeat || 1;
    renderLoopList();
    $("#loopRepeat").value = state.loopRepeat;
    updateLeds(); updateHints(); refreshOutput();
    flashStatus(`Loop cargado: ${loop.name}`);
  }
  function deleteCustomLoop(id) {
    writeCustomLoops(readCustomLoops().filter(l => l.id !== id));
    renderCustomLoopsList();
  }

  /* ---- Add / remove individual loop steps ---- */
  function addLoopStep(label, desc) {
    const clean = (label || "").trim();
    if (!clean) { flashStatus("Escribe un nombre para el paso antes de añadirlo."); return; }
    state.loop.push({
      id: `custom-${Date.now()}`,
      label: clean,
      desc: (desc || "").trim() || "Paso personalizado del loop.",
      on: true,
      custom: true
    });
    renderLoopList();
    updateLeds(); updateHints(); refreshOutput();
  }
  function deleteLoopStep(id) {
    state.loop = state.loop.filter(s => s.id !== id);
    renderLoopList();
    updateLeds(); updateHints(); refreshOutput();
  }

  function serializeState() {
    return JSON.parse(JSON.stringify(state));
  }

  function saveToHistory() {
    const text = currentPromptOrWarn();
    if (!text) return;
    const list = readHistory();
    const name = state.vars.project || (USE_CASES.find(c => c.id === state.useCase) || {}).label || "Prompt sin nombre";
    list.unshift({
      id: `h-${Date.now()}`,
      name,
      date: new Date().toISOString(),
      caseLabel: (USE_CASES.find(c => c.id === state.useCase) || {}).label || "—",
      modelLabel: (MODELS.find(m => m.id === state.model) || {}).label || "—",
      state: serializeState(),
      text
    });
    // keep last 40 to avoid unbounded growth
    writeHistory(list.slice(0, 40));
    renderHistory();
    flashStatus("Guardado en historial.");
  }

  function renderHistory() {
    const list = readHistory();
    const el = $("#historyList");
    if (!list.length) {
      el.innerHTML = `<li class="history-empty">Aún no has guardado ningún prompt.</li>`;
      return;
    }
    el.innerHTML = list.map(item => {
      const d = new Date(item.date);
      const dateLabel = isNaN(d) ? "" : d.toLocaleString();
      return `
      <li class="history-item">
        <div class="history-item__top">
          <span class="history-item__name">${escapeHtml(item.name)}</span>
        </div>
        <div class="history-item__date">${dateLabel}</div>
        <div class="history-item__meta">${escapeHtml(item.caseLabel)} · ${escapeHtml(item.modelLabel)}</div>
        <div class="history-item__row">
          <button class="btn" data-load-history="${item.id}" type="button">Cargar</button>
          <button class="btn btn--danger" data-delete-history="${item.id}" type="button">Eliminar</button>
        </div>
      </li>`;
    }).join("");
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));
  }


  function normalizeState(saved) {
    const next = Object.assign({}, state, saved || {});
    next.roles = Array.isArray(next.roles) ? next.roles.filter(id => ROLES.some(r => r.id === id)) : [];
    next.skills = Array.isArray(next.skills) ? next.skills.filter(id => SKILLS.some(s => s.id === id)) : [];
    next.loop = Array.isArray(next.loop) && next.loop.length
      ? next.loop.filter(s => s && s.id).map(s => ({ ...s, on: Boolean(s.on) }))
      : DEFAULT_LOOP.map(s => ({ ...s }));
    next.muletillasCats = Array.isArray(next.muletillasCats) ? next.muletillasCats.filter(id => MULETILLAS_CATEGORIES.some(c => c.id === id)) : [];
    next.vars = Object.assign({ project: "", type: "", goal: "", audience: "", strictness: "auditoría brutal", format: "informe estructurado", constraints: "", extraVars: "" }, next.vars || {});
    next.loopRepeat = Math.max(1, Math.min(9, Number(next.loopRepeat) || 1));
    return next;
  }

  function loadFromHistory(id) {
    const item = readHistory().find(h => h.id === id);
    if (!item) return;
    Object.assign(state, normalizeState(item.state));
    syncFormFieldsFromState();
    renderAll();
    closeHistoryDrawer();
    flashStatus(`Cargado: ${item.name}`);
    activateTab("output");
  }

  function exportHistoryAll() {
    const list = readHistory();
    if (!list.length) { flashStatus("El historial está vacío: no hay nada que exportar."); return; }
    const payload = { app: "PromptForge 404", version: APP_VERSION, exportedAt: new Date().toISOString(), history: list };
    downloadFile("promptforge404-historial.json", JSON.stringify(payload, null, 2), "application/json;charset=utf-8");
    flashStatus(`Historial exportado (${list.length} prompts).`);
  }

  function exportCurrentPack() {
    const text = currentPromptOrWarn();
    if (!text) return;
    const payload = {
      app: "PromptForge 404",
      version: APP_VERSION,
      type: "promptforge-pack",
      exportedAt: new Date().toISOString(),
      prompt: text,
      state: serializeState(),
      selectedSkills: SKILLS.filter(s => state.skills.includes(s.id)),
      selectedLoop: state.loop.filter(s => s.on),
      extraVars: parseExtraVars(state.vars.extraVars)
    };
    downloadFile(`${slug(state.vars.project || state.useCase || "promptforge-pack")}.promptforge.json`, JSON.stringify(payload, null, 2), "application/json;charset=utf-8");
    flashStatus("Pack exportado con configuración, prompt, skills y loop.");
  }

  function exportLibraryPack() {
    const payload = {
      app: "PromptForge 404",
      version: APP_VERSION,
      type: "promptforge-library",
      exportedAt: new Date().toISOString(),
      categories: TEMPLATE_CATEGORIES,
      templates: TEMPLATES.map(t => ({ id: t.id, label: t.label, category: getTemplateCategory(t), state: t.state })),
      skills: SKILLS,
      defaultLoop: DEFAULT_LOOP
    };
    downloadFile("promptforge404-biblioteca-v4.3.json", JSON.stringify(payload, null, 2), "application/json;charset=utf-8");
    flashStatus(`Biblioteca exportada: ${TEMPLATES.length} plantillas y ${SKILLS.length} skills.`);
  }

  function importPackFile(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      let parsed;
      try {
        parsed = JSON.parse(reader.result);
      } catch (e) {
        flashStatus("El archivo no es un JSON válido.");
        return;
      }
      // Full-history export: { history: [...] }
      if (parsed && Array.isArray(parsed.history)) {
        const existing = readHistory();
        const existingIds = new Set(existing.map(h => h.id));
        const incoming = parsed.history.filter(h => h && h.id && !existingIds.has(h.id));
        writeHistory([...incoming, ...existing].slice(0, 60));
        renderHistory();
        flashStatus(`Importados ${incoming.length} prompts del historial.`);
        return;
      }
      if (parsed && parsed.type === "promptforge-library") {
        flashStatus("Biblioteca reconocida. Esta versión exporta bibliotecas como respaldo; para aplicar, importa un pack de prompt concreto.");
        return;
      }
      // Single prompt/template pack: { state: {...}, prompt: "..." }
      if (parsed && parsed.state) {
        Object.assign(state, normalizeState(parsed.state));
        syncFormFieldsFromState();
        renderAll();
        flashStatus("Pack importado y aplicado a la configuración actual.");
        return;
      }
      flashStatus("El archivo no tiene un formato reconocido (ni historial ni pack de configuración).");
    };
    reader.onerror = () => flashStatus("No se pudo leer el archivo.");
    reader.readAsText(file);
  }

  function deleteFromHistory(id) {
    writeHistory(readHistory().filter(h => h.id !== id));
    renderHistory();
  }

  function clearAll() {
    if (!confirm("¿Borrar toda la configuración actual? Esto no afecta al historial guardado.")) return;
    state.useCase = null;
    state.model = null;
    state.roles = [];
    state.skills = [];
    state.loop = DEFAULT_LOOP.map(s => ({ ...s }));
    state.loopRepeat = 1;
    state.muletillasOn = false;
    state.muletillasCats = [];
    state.vars = { project: "", type: "", goal: "", audience: "", strictness: "auditoría brutal", format: "informe estructurado", constraints: "", extraVars: "" };
    state.noMarkdown = false;
    state.phases = true;
    state.templateSearch = "";
    state.templateCategory = "all";
    const search = $("#templateSearch");
    const category = $("#templateCategory");
    if (search) search.value = "";
    if (category) category.value = "all";
    syncFormFieldsFromState();
    renderTemplateControls();
    renderTemplateChips();
    renderAll();
    flashStatus("Configuración reiniciada. El historial y los loops guardados no se han borrado.");
  }

  function applyTemplate(id) {
    const tpl = TEMPLATES.find(t => t.id === id);
    if (!tpl) return;
    const s = tpl.state;
    state.useCase = s.useCase;
    state.model = s.model;
    state.roles = [...s.roles];
    state.skills = [...(s.skills || [])];
    state.loop = DEFAULT_LOOP.map(step => ({ ...step, on: s.loopOn.includes(step.id) }));
    state.loopRepeat = s.loopRepeat;
    state.muletillasOn = s.muletillas;
    state.muletillasCats = [...s.muletillasCats];
    state.vars = {
      project: s.project || "", type: s.type || "", goal: s.goal || "", audience: s.audience || "",
      strictness: s.strictness || "auditoría brutal", format: s.format || "informe estructurado", constraints: s.constraints || "", extraVars: s.extraVars || ""
    };
    state.noMarkdown = s.noMarkdown;
    state.phases = s.phases;
    syncFormFieldsFromState();
    renderAll();
    flashStatus(`Plantilla aplicada: ${tpl.label}`);
  }

  function syncFormFieldsFromState() {
    $("#loopRepeat").value = state.loopRepeat;
    $("#muletillasToggle").checked = state.muletillasOn;
    $("#varProject").value = state.vars.project;
    $("#varType").value = state.vars.type;
    $("#varGoal").value = state.vars.goal;
    $("#varAudience").value = state.vars.audience;
    $("#varStrictness").value = state.vars.strictness;
    $("#varFormat").value = state.vars.format;
    $("#varConstraints").value = state.vars.constraints;
    $("#varExtraVars").value = state.vars.extraVars || "";
    $("#modeNoMarkdown").checked = state.noMarkdown;
    $("#modePhases").checked = state.phases;
  }



  function isDesktopLayout() {
    return typeof window.matchMedia === "function" && window.matchMedia("(min-width: 960px)").matches;
  }

  function syncPanelsToViewport() {
    const desktop = isDesktopLayout();
    const configActive = $("#tabConfig").classList.contains("is-active");
    const outputActive = $("#tabOutput").classList.contains("is-active");
    if (desktop) {
      $("#panelConfig").hidden = false;
      $("#panelOutput").hidden = false;
      return;
    }
    $("#panelConfig").hidden = !configActive;
    $("#panelOutput").hidden = !outputActive;
  }

  /* ------------------------------------------------------------------ */
  /* Drawer + tabs helpers                                              */
  /* ------------------------------------------------------------------ */

  function openHistoryDrawer() {
    renderHistory();
    $("#historyDrawer").hidden = false;
    $("#drawerBackdrop").hidden = false;
    $("#closeHistoryBtn").focus();
  }
  function closeHistoryDrawer() {
    $("#historyDrawer").hidden = true;
    $("#drawerBackdrop").hidden = true;
    $("#openHistoryBtn").focus();
  }

  function activateTab(which) {
    const isConfig = which === "config";
    $("#tabConfig").classList.toggle("is-active", isConfig);
    $("#tabConfig").setAttribute("aria-selected", String(isConfig));
    $("#tabOutput").classList.toggle("is-active", !isConfig);
    $("#tabOutput").setAttribute("aria-selected", String(!isConfig));
    syncPanelsToViewport();
    if (!isConfig) $("#outputDot").hidden = true;
  }

  /* ------------------------------------------------------------------ */
  /* 6. WIRING                                                           */
  /* ------------------------------------------------------------------ */

  function wireEvents() {
    // Case / model / role selection (event delegation)
    $("#caseGrid").addEventListener("click", e => {
      const btn = e.target.closest("[data-case]");
      if (!btn) return;
      state.useCase = state.useCase === btn.dataset.case ? state.useCase : btn.dataset.case;
      renderAll();
    });
    $("#modelGrid").addEventListener("click", e => {
      const btn = e.target.closest("[data-model]");
      if (!btn) return;
      state.model = btn.dataset.model;
      renderAll();
    });
    $("#roleGrid").addEventListener("click", e => {
      const btn = e.target.closest("[data-role]");
      if (!btn) return;
      const id = btn.dataset.role;
      const idx = state.roles.indexOf(id);
      if (idx === -1) state.roles.push(id); else state.roles.splice(idx, 1);
      renderAll();
    });


    $("#skillGrid").addEventListener("click", e => {
      const exportBtn = e.target.closest("[data-skill-export]");
      if (exportBtn) {
        exportSkill(exportBtn.dataset.skillExport);
        return; // exporting doesn't toggle selection
      }
      const card = e.target.closest("[data-skill]");
      if (!card) return;
      toggleSkill(card.dataset.skill);
    });
    // Cards are div[role="button"] now (a real <button> can't nest another
    // button for the per-skill export control), so keyboard activation
    // needs to be wired explicitly to keep this accessible.
    $("#skillGrid").addEventListener("keydown", e => {
      const card = e.target.closest("[data-skill]");
      if (!card || e.target.closest("[data-skill-export]")) return;
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        toggleSkill(card.dataset.skill);
      }
    });

    // Loop list: toggle / reorder / delete
    $("#loopList").addEventListener("click", e => {
      const upBtn = e.target.closest("[data-loop-up]");
      const downBtn = e.target.closest("[data-loop-down]");
      const delBtn = e.target.closest("[data-loop-delete]");
      if (upBtn) moveLoopStep(upBtn.dataset.loopUp, -1);
      if (downBtn) moveLoopStep(downBtn.dataset.loopDown, 1);
      if (delBtn) deleteLoopStep(delBtn.dataset.loopDelete);
    });
    $("#loopList").addEventListener("change", e => {
      const toggle = e.target.closest("[data-loop-toggle]");
      if (!toggle) return;
      const step = state.loop.find(s => s.id === toggle.dataset.loopToggle);
      if (step) step.on = toggle.checked;
      renderAll();
    });
    $("#loopRepeat").addEventListener("input", e => {
      state.loopRepeat = Math.max(1, Math.min(9, Number(e.target.value) || 1));
      e.target.value = state.loopRepeat;
      refreshOutput();
    });

    // Loop list: drag-and-drop reorder (mouse/trackpad). Up/down buttons remain
    // as the accessible, keyboard-operable way to do the same thing.
    let dragId = null;
    $("#loopList").addEventListener("dragstart", e => {
      const li = e.target.closest("[data-loop-id]");
      if (!li) return;
      dragId = li.dataset.loopId;
      e.dataTransfer.effectAllowed = "move";
    });
    $("#loopList").addEventListener("dragover", e => {
      if (!dragId) return;
      e.preventDefault();
      const li = e.target.closest("[data-loop-id]");
      if (!li || li.dataset.loopId === dragId) return;
      li.classList.add("is-drop-target");
    });
    $("#loopList").addEventListener("dragleave", e => {
      const li = e.target.closest("[data-loop-id]");
      if (li) li.classList.remove("is-drop-target");
    });
    $("#loopList").addEventListener("drop", e => {
      e.preventDefault();
      const li = e.target.closest("[data-loop-id]");
      if (li) li.classList.remove("is-drop-target");
      if (!dragId || !li || li.dataset.loopId === dragId) { dragId = null; return; }
      const from = state.loop.findIndex(s => s.id === dragId);
      const to = state.loop.findIndex(s => s.id === li.dataset.loopId);
      if (from === -1 || to === -1) { dragId = null; return; }
      const [moved] = state.loop.splice(from, 1);
      state.loop.splice(to, 0, moved);
      dragId = null;
      renderLoopList();
      refreshOutput();
    });

    // Add a custom step to the loop
    $("#addLoopStepBtn").addEventListener("click", () => {
      const labelEl = $("#newLoopStepLabel");
      const descEl = $("#newLoopStepDesc");
      addLoopStep(labelEl.value, descEl.value);
      labelEl.value = "";
      descEl.value = "";
      labelEl.focus();
    });

    // Save / load / delete custom loops
    $("#saveLoopBtn").addEventListener("click", () => {
      const nameEl = $("#newLoopName");
      saveCurrentLoopAs(nameEl.value);
      nameEl.value = "";
    });
    $("#customLoopsList").addEventListener("click", e => {
      const loadBtn = e.target.closest("[data-load-loop]");
      const delBtn = e.target.closest("[data-delete-loop]");
      if (loadBtn) loadCustomLoop(loadBtn.dataset.loadLoop);
      if (delBtn) deleteCustomLoop(delBtn.dataset.deleteLoop);
    });

    // Muletillas
    $("#muletillasToggle").addEventListener("change", e => {
      state.muletillasOn = e.target.checked;
      renderAll();
    });
    $("#muletillasList").addEventListener("change", e => {
      const box = e.target.closest("[data-muletilla]");
      if (!box) return;
      const id = box.dataset.muletilla;
      const idx = state.muletillasCats.indexOf(id);
      if (box.checked && idx === -1) state.muletillasCats.push(id);
      if (!box.checked && idx !== -1) state.muletillasCats.splice(idx, 1);
      refreshOutput();
    });

    // Variables
    const varMap = { varProject: "project", varType: "type", varGoal: "goal", varAudience: "audience", varConstraints: "constraints", varExtraVars: "extraVars" };
    Object.entries(varMap).forEach(([elId, key]) => {
      $("#" + elId).addEventListener("input", e => {
        state.vars[key] = e.target.value;
        refreshOutput();
      });
    });
    $("#varStrictness").addEventListener("change", e => { state.vars.strictness = e.target.value; refreshOutput(); });
    $("#varFormat").addEventListener("change", e => { state.vars.format = e.target.value; refreshOutput(); });

    // Modes
    $("#modeNoMarkdown").addEventListener("change", e => { state.noMarkdown = e.target.checked; refreshOutput(); });
    $("#modePhases").addEventListener("change", e => { state.phases = e.target.checked; refreshOutput(); });

    // Templates
    $("#templateSearch").addEventListener("input", e => {
      state.templateSearch = e.target.value;
      renderTemplateChips();
    });
    $("#templateCategory").addEventListener("change", e => {
      state.templateCategory = e.target.value;
      renderTemplateChips();
    });
    $("#templateChips").addEventListener("click", e => {
      const chip = e.target.closest("[data-template]");
      if (!chip) return;
      applyTemplate(chip.dataset.template);
    });

    // Actions
    $("#btnCopy").addEventListener("click", async () => {
      const text = currentPromptOrWarn();
      if (!text) return;
      try {
        await navigator.clipboard.writeText(text);
        flashStatus("Prompt copiado al portapapeles.");
      } catch (e) {
        // Fallback for contexts without Clipboard API permission
        const ta = document.createElement("textarea");
        ta.value = text;
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        try { document.execCommand("copy"); flashStatus("Prompt copiado al portapapeles."); }
        catch (e2) { flashStatus("No se pudo copiar automáticamente. Selecciona el texto manualmente."); }
        ta.remove();
      }
    });
    $("#btnTxt").addEventListener("click", () => {
      const text = currentPromptOrWarn();
      if (!text) return;
      downloadFile(`${slug(state.vars.project || state.useCase)}.txt`, text, "text/plain;charset=utf-8");
      flashStatus("Descargado como .txt");
    });
    $("#btnMd").addEventListener("click", () => {
      const text = currentPromptOrWarn();
      if (!text) return;
      downloadFile(`${slug(state.vars.project || state.useCase)}.md`, text, "text/markdown;charset=utf-8");
      flashStatus("Descargado como .md");
    });

    $("#btnJson").addEventListener("click", () => {
      const text = currentPromptOrWarn();
      if (!text) return;
      const payload = {
        app: "PromptForge 404",
        version: APP_VERSION,
        createdAt: new Date().toISOString(),
        prompt: text,
        state: serializeState()
      };
      downloadFile(`${slug(state.vars.project || state.useCase)}.json`, JSON.stringify(payload, null, 2), "application/json;charset=utf-8");
      flashStatus("Descargado como .json");
    });

    $("#btnPack").addEventListener("click", exportCurrentPack);
    $("#btnSave").addEventListener("click", saveToHistory);
    $("#btnClear").addEventListener("click", clearAll);
    $("#btnResetTop").addEventListener("click", clearAll);

    // History drawer
    $("#openHistoryBtn").addEventListener("click", openHistoryDrawer);
    $("#closeHistoryBtn").addEventListener("click", closeHistoryDrawer);
    $("#drawerBackdrop").addEventListener("click", closeHistoryDrawer);
    document.addEventListener("keydown", e => {
      if (e.key !== "Escape") return;
      if (!$("#historyDrawer").hidden) closeHistoryDrawer();
      const help = $("#helpModal");
      if (help && !help.hidden) closeHelp();
      if (!$("#onboarding").hidden) closeOnboarding(true);
    });
    $("#historyList").addEventListener("click", e => {
      const loadBtn = e.target.closest("[data-load-history]");
      const delBtn = e.target.closest("[data-delete-history]");
      if (loadBtn) loadFromHistory(loadBtn.dataset.loadHistory);
      if (delBtn) deleteFromHistory(delBtn.dataset.deleteHistory);
    });
    $("#btnExportHistory").addEventListener("click", exportHistoryAll);
    $("#btnExportLibrary").addEventListener("click", exportLibraryPack);
    $("#btnImportPack").addEventListener("click", () => $("#importPackInput").click());
    $("#importPackInput").addEventListener("change", e => {
      const file = e.target.files && e.target.files[0];
      importPackFile(file);
      e.target.value = ""; // allow re-importing the same file name later
    });

    // Mobile tabs
    $("#tabConfig").addEventListener("click", () => activateTab("config"));
    $("#tabOutput").addEventListener("click", () => activateTab("output"));

    // Onboarding
    $("#onboardingGrid").addEventListener("click", e => {
      const btn = e.target.closest("[data-quickstart]");
      if (!btn) return;
      applyQuickstart(btn.dataset.quickstart);
    });
    $("#onboardingSkip").addEventListener("click", () => closeOnboarding(true));
    $("#onboardingClose").addEventListener("click", () => closeOnboarding(true));
    $("#openOnboardingBtn").addEventListener("click", openOnboarding);
    $("#openHelpBtn").addEventListener("click", openHelp);
    $("#helpClose").addEventListener("click", closeHelp);
    $("#helpModal").addEventListener("click", e => { if (e.target.id === "helpModal") closeHelp(); });

    // Theme switcher
    $("#themeSwitcher").addEventListener("click", e => {
      const btn = e.target.closest("[data-theme-set]");
      if (!btn) return;
      setTheme(btn.dataset.themeSet);
    });
  }

  function toggleSkill(id) {
    const idx = state.skills.indexOf(id);
    if (idx === -1) state.skills.push(id); else state.skills.splice(idx, 1);
    renderAll();
  }

  function exportSkill(id) {
    const skill = SKILLS.find(s => s.id === id);
    if (!skill) return;
    const lines = [
      `# Skill: ${skill.label}`,
      "",
      `_${skill.desc}_`,
      "",
      "## Instrucciones",
      ...skill.instructions.map(i => `- ${i}`),
      "",
      "---",
      "Exportado desde PromptForge 404."
    ];
    downloadFile(`skill-${slug(skill.label)}.md`, lines.join("\n") + "\n", "text/markdown;charset=utf-8");
    flashStatus(`Skill exportada: ${skill.label}`);
  }

  function moveLoopStep(id, dir) {
    const i = state.loop.findIndex(s => s.id === id);
    const j = i + dir;
    if (i === -1 || j < 0 || j >= state.loop.length) return;
    const [step] = state.loop.splice(i, 1);
    state.loop.splice(j, 0, step);
    renderLoopList();
    refreshOutput();
  }

  function init() {
    loadTheme();
    renderTemplateControls();
    renderTemplateChips();
    renderOnboarding();
    renderThemeSwitcher();

    // Decide onboarding visibility as early as possible so it can never be
    // skipped by an unrelated failure later in init().
    let onboarded = false;
    try { onboarded = localStorage.getItem(ONBOARDED_KEY) === "1"; } catch (e) { /* non-fatal */ }
    if (!onboarded) openOnboarding();

    renderAll();
    renderHistory();
    wireEvents();
    syncPanelsToViewport();
    window.addEventListener("resize", syncPanelsToViewport);
  }

  document.addEventListener("DOMContentLoaded", init);
})();
