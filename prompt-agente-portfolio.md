# Prompt para el agente del portfolio (Astro + Django) — v3

Contexto: reviso http://192.168.1.77:4321/ (Astro 7.5.3, frontend Astro, API/contenido en Django, ambiente de desarrollo). El cambio ES/EN ya funciona con un botón en el cliente (guarda `lang` en localStorage, cambia `document.documentElement.lang` y persiste entre rutas).

**Alcance — léelo primero:** la experiencia laboral (/work), los proyectos y el blog los cargo yo desde la base de datos. NO toques esos datos, NO los reemplaces en código, NO cambies plantillas de contenido ni borres lo que hay. Solo entra a modificar lo ajeno a experiencia/proyectos/blog: copys fijos de la interfaz, navegación, pie de página, metadata/SEO, formato de fechas, renderizado de tags y ajustes visuales de la interfaz. Si algo mejora la UI de esas páginas sin tocar sus datos (layout, chips, imágenes de portada, responsive), hazlo y explícalo.

## 1. Copys fijos que sí puedes reescribir (no son datos de la BD)

- **Hero**: hoy es un resumen de CV, no una propuesta. Debe decir en una línea qué resuelvo y para quién, y luego una línea de prueba. Propuesta (ajustar, no copiar literal):
  - EN: "I build AI agents and web systems that take manual work out of operations: bookings, inventory and reporting." + "8 systems delivered to local businesses, one app on Google Play, and my own Ubuntu server running open-source LLMs on two P100 GPUs."
  - ES: "Desarrollo agentes de IA y sistemas web que quitan trabajo manual de la operación: reservas, inventario y reportes." + "8 sistemas entregados a negocios locales, una app publicada en Google Play y un servidor propio con dos GPU P100 para modelos de código abierto."
- **Jerarquía de CTA**: hoy la acción principal es "Read my blog". Cambiar a: **Ver proyectos** (primario), **Descargar CV** (secundario), **Contacto** (terciario). El blog no es la acción principal de alguien que busca trabajo.
- **Subtítulos de sección**: "Projects I have worked on." y "Notes on development, automation and AI." son planos. Cambiar por una línea con enfoque (p. ej. "Sistemas que reemplazan captura manual y hojas de cálculo" / "Notas técnicas de lo que construyo y opero").
- **Bloque de contacto**: "If you'd like to talk about a project or AI automation, you can email me." → agregar disponibilidad, zona horaria y qué busca, p. ej. "Disponible para puestos remotos junior (AI/automation, platform) y proyectos freelance. Tizimín, Yucatán (UTC-6). Respondo en menos de 24 h." Correo y WhatsApp visibles; GitHub Wooz27. Si hay LinkedIn, añadirlo; si no, no inventarlo.
- **Encabezado de tecnologías**: dejar más corto y agrupado (IA generativa / Integraciones / Infraestructura / Desarrollo y datos). No es contenido de blog/proyectos.
- **Botón de descarga de CV**: añadir el enlace a la versión en inglés y en español como archivos estáticos en /cv (el archivo lo pongo yo).
- **Footer**: quitar "All systems normal" (parece resto de página de estado).
- Tono: directo, de analista. Nada de "soy estudiante", "passionate", "innovative solutions", "leveraging". No inventes títulos ni métricas.

## 2. Bugs de interfaz / SEO que sí debes corregir

- **Tags duplicados** en cada card y post: se renderizan dos filas de chips (p. ej. DJANGO/PYTHON/ARQUITECTURA y DJANGO/PYTHON/SQLITE). Revisa si vienen de dos campos distintos (tags y stack): en ese caso etiquetarlos o unificarlos en la UI sin borrar datos. Si es un duplicado de render, deduplica.
- **Formato de fecha sin traducir en ES**: en modo español las fechas salen "DEC 23, 2026" / "17 NOV 2026". Formatear por idioma (p. ej. "23 dic 2026").
- `canonical` apunta a `http://localhost:4321/`. Poner la URL pública de producción.
- `hreflang`/URL por idioma: hoy el idioma vive en localStorage y no hay URL por idioma. El español no se puede compartir ni indexar. Implementar rutas `/es/...` equivalentes con `hreflang` por página, manteniendo el botón como atajo y sin perder la ruta al cambiar de idioma.
- `document.documentElement.lang` debe corresponder al idioma activo en cada ruta (revisar que no quede fijo en "en" en el HTML servido).
- Nav "Experience" apunta a /work; /experience no existe: dejar redirect o mantener /work, pero sin enlaces muertos.
- Metadata/title/meta description con el título único del sitio: "AI & Automation Developer" (inglés) / "Desarrollador de IA y automatización" (español). Revisar el `title` actual y las etiquetas por ruta.
- **Campos bilingües para el contenido que yo cargo**: si el sitio se ve en ES pero los títulos/descripciones que cargo desde la base están en un idioma, se mezcla. Deja la interfaz preparada para recibir campos por idioma (o un fallback claro) en proyectos, blog y experiencia. No cargues tú el contenido; solo el soporte de UI/admin.

## 3. Mejoras de interfaz que necesito que evalúes (sin tocar los datos)

- **Hero**: demasiado aire vacío antes del texto y nombre gigante; el espacio no comunica. Reducir altura y subir el bio.
- **Contraste**: el "Hello, I'm" en gris claro no tiene contraste suficiente; subir a un tono legible (AA).
- **Plantillas de proyecto**: preparar la ficha para mostrar **imagen de portada** (si el admin tiene campo, que se renderice; si no, deja el soporte en la plantilla y el campo) y un bloque de "stack". Mientras tanto, las tarjetas existentes pueden quedar tal cual.
- **Móvil**: que el listado de proyectos no rompa con el sidebar de tags en 390 px.
- **Responsive general**: revisar 1440 y 390 px en home, /work, /projects, /blog y fichas.
- **A11y/perf**: respetar `prefers-reduced-motion` en el fondo animado, foco visible, `alt` en imágenes, Lighthouse de accesibilidad ≥ 90.
- Cualquier otra mejora visual que detectes (jerarquía tipográfica, espaciados, estados hover/active, skeletons) hazla y repórtala.

## 4. Criterios de aceptación

1. Experiencia, proyectos y blog siguen intactos en datos y plantillas; nada de reemplazarlos ni borrar lo que hay en la BD.
2. Botón ES/EN funciona en home, /work, /projects, /blog y fichas; fechas, labels y UI traducidas de verdad; si añades rutas /es, equivalencia sin 404 y `hreflang`.
3. Tags sin duplicados en cards y posts.
4. Hero, CTAs, subtítulos, contacto, footer y metadata reescritos según lo anterior; enlace de descarga de CV presente.
5. `lang`, canonical, title y meta description correctos por idioma.
6. Sin enlaces muertos.
7. Verificado en 1440 y 390 px; Lighthouse a11y ≥ 90.
8. El reporte final lista: qué cambiaste, qué mejoras visuales añadiste y qué quedó pendiente.

Si algo te obliga a tocar datos de experiencia, proyectos o blog, para y pregúntame antes.
