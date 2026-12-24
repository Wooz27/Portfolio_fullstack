# Indicaciones de mejora — portafolio (revisión del 24 dic 2026)

Revisión hecha sobre el repo `Wooz27/Portfolio_fullstack` (commit `46b5659`, clonado y desplegado aquí con el backend Django + frontend Astro y los datos de demo del `seed`). Se revisaron 14 rutas en EN y ES, a **1440 y 390 px**, con scrape de Firecrawl, navegador real y build de producción. El detalle de lo observado va abajo, separado entre **lo que corrige el desarrollador (código/UI)** y **lo que captura el autor desde el admin (BD)**.

## Cómo se revisó

- Repo clonado en `/home/wooz/portfolio-eval/Portfolio_fullstack`; backend `.venv` (Django 6.1.4) en `:8000`, frontend `npm ci` + `npm run dev` en `:4321` (con Node 26; el host tiene 22.22.3 y Astro 7 exige ≥22.23.4).
- Datos de demo cargados con `python manage.py seed` (8 proyectos, 5 posts, 4 trabajos).
- 28 capturas full-page en `/home/wooz/portfolio-eval/shots/` (14 rutas × 1440/390).
- `npm run build` OK: 40 páginas, `sitemap-index.xml` y `rss.xml` se generan en `dist/`.
- `firecrawl` scrape OK vía túnel público; se validó también el HTML servido (title, description, canonical, hreflang, links, imgs, alt).

---

## A. Código / UI — lo que sí debe corregir el desarrollador (NO toca BD)

### A1. Marca, header y assets de plantilla
- El header y el footer dicen **"software & systems"** (EN) / **"software y sistemas"** (ES) y usan el isotipo de la plantilla (`public/brand.svg`, una "A"). En `i18n.ts` el valor `brand.label` sigue con ese texto y el header cae a él cuando `PUBLIC_BRAND_LABEL` está vacío. Dejar `brand.label: ""` en ambos idiomas y que se vea solo **Reynaldo Manzanilla**; si quieres ícono, que sea un monograma propio (o ninguno).
- `public/favicon.svg` es el de Astro Sphere. Reemplazar por favicon propio.
- `public/open-graph.jpg` (960×480) es la tarjeta de la plantilla con el texto **"Astro Sphere — A portfolio and blog for designers and developers."** Reemplazar por una tarjeta propia 1200×630 (nombre + rol + opcionalmente una captura).
- Al compartir, `og:image` y `og:url` salen de `SITE_URL` (`http://localhost:4321` en esta copia, o `https://wooz27.github.io` si queda vacío). En producción hay que fijar `SITE_URL` al dominio real; si no, la vista previa en LinkedIn apunta a localhost / a un host que da 404.

### A2. Hero de la home
- La sección hero mide `min-h-svh`: **900 px de alto en 1440** y el bloque de texto queda centrado; entre los botones y "About" quedan ~400 px vacíos (H1 de 36 px). Se ve desproporcionado. Bajar a algo tipo `min-h-[65vh]` / `py-16 md:py-24` y subir "About" para que la home arranque con contenido.
- El eyebrow del hero repite el nombre (ya está en el header). Usarlo para rol + ubicación: **"AI Solutions Engineer — Tizimín, Yucatán (UTC-6)"** / **"Ingeniero de Soluciones de IA — Tizimín, Yucatán (UTC-6)"**. Hoy **ningún lugar visible dice el rol** (solo el `<title>`).
- No hay CTA de contacto en el nav ni en el hero (solo al final de la página). Añadir "Contact" al nav o un botón terciario en el hero.
- El hero no tiene ningún ancla visual (todo texto sobre el fondo de estrellas/arco). Opcional: una línea de prueba (3 bullets con cliente/sistema, servidor propio, 2×P100) o una captura real.

### A3. Home — secciones
- Título "Own server" → "Self-hosted infrastructure" / "Infraestructura propia" (más formal).
- "Technologies I use" → "Technologies and how I work" / "Tecnologías y forma de trabajo" (el primer grupo pasa a ser "Con el cliente", ver sección B).
- **Formación**: hoy solo figura Ingeniería en Datos e IA (IEU). Agregar la segunda carrera (Informática, 3.º semestre).
- **Idiomas**: hoy "Español nativo. Inglés A2 con lectura de documentación técnica." Agregar "en curso".
- **Contacto**: cambiar el texto "Available for junior remote roles…" (ver B).
- El bloque de contacto ya muestra Ubicación, WhatsApp, Email, GitHub y **LinkedIn** (bien, siempre que `PUBLIC_LINKEDIN_URL` esté definido; si no, desaparece).
- "About" arranca justo con el nombre otra vez ("My name is Reynaldo Manzanilla…"); se puede abreviar.

### A4. /projects
- **Contador con salto**: el HTML inicial dice `SHOWING 0 OF 8 PROJECTS` y tras hidratar cambia a `8 of 8`. Hay un flash visible de "0". Renderizar el número correcto desde el servidor o no mostrar el contador hasta hidratar.
- **Barra de TAGS**: 26 etiquetas como checkboxes en una barra sticky; en 1440 se come media pantalla de alto y empuja el listado; en 390 es un riel horizontal con scroll (funciona, pero no hay indicio visual de que se puede deslizar). Considerar: mostrar solo las etiquetas usadas, agrupar por tipo, o un "más etiquetas" desplegable.
- Los tags mezclan ES/EN ("Diseño", "Facturación", "Mapas", "Open Data") — pero eso es dato de la BD (ver C).
- Las tarjetas no llevan portada (las fichas sí). Decidir si se quiere imagen en la tarjeta (si existe `images[0]`).

### A5. Ficha de proyecto
- **URLs de media**: las portadas salen como `http://localhost:8000/media/...` porque se construyen desde `PUBLIC_API_URL`. En local funciona; en cualquier visita externa se rompen si `PUBLIC_API_URL` no es el host público. Revisar `resolveMediaUrl`/deploy: `PUBLIC_API_URL` debe ser público y `ALLOWED_HOSTS`/CORS deben incluir el dominio.
- En la copia de demo, la portada es la imagen Pillow con el texto **"Diseño de muestra · 1"** y "See demo" apunta a `https://facturacion-nova.example.com` (404). Son datos de demo (autor); el código del botón está bien, pero si un proyecto no tiene demo real, no debería pintarse.
- `alt` de imágenes: "Cover image of {title}" / "Image 1 from {title}" — genérico. Si son capturas de interfaz, el admin no tiene campo alt; se puede generar algo más descriptivo desde el título + tipo de imagen.
- El "1 MIN READ" se calcula sobre el contenido (revisar que el conteo no cuente HTML y que no diga "1" en posts de 5 minutos; hoy el post de demo marca 1 con 3 párrafos).

### A6. Blog
- Listado y posts: en EN aparecen títulos/resúmenes en español porque los campos `*_en` de la BD están vacíos (fallback correcto a ES). Opcional: mostrar un badge "ES" cuando el contenido cae al otro idioma; de fondo es dato (C).
- Los bloques de código tienen `overflow-x-auto`: bien.
- "Code snippets" se ve en inglés en la versión ES; verificar las claves de i18n (en el HTML de /es el H2 dice "Fragmentos de código", ok; el `article.code` traducido ya funciona).

### A7. /work
- En EN, roles y bullets salen en español (`role_en`/`content_en` vacíos en el seed). Es dato (C).
- **Orden**: hoy va UBSS (Feb 2025–Oct 2026) antes que "Proyectos freelance" (Sep 2024–Present) porque se ordena por fecha de inicio. Con un empleo actual, conviene que lo presente vaya primero (ordenar por fecha fin / presente).
- Las fechas ya se formatean por idioma (`Feb 2025 - Oct 2026` / `feb 2025 - oct 2026`); revisar que "Present" / "Presente" se use según idioma (i18n `work.present` existe).

### A8. /search
- La página al entrar está vacía (solo el input): `document.body.innerText` tiene 134 caracteres. Añadir texto de ayuda/chips con tags o mostrar recientes hasta que se escriba.
- Al buscar "django" en /search, el resultado muestra `FOUND 10 RESULTS FOR 'DJANGO'` (texto en inglés y en mayúsculas) — en /es debería salir traducido si `search.results` está en `i18n.ts`; revisar si el componente usa la clave.
- Orden de resultados poco claro: "CORS entre Astro y Django en local" (6 dic) aparece antes que "Tags globales…" (24 dic). Revisar el orden por defecto (¿ascendente?) o añadir el selector de orden que sí tiene /projects.

### A9. Accesibilidad / contraste
- Fechas y chips usan gris claro y tamaño ~11-12 px en mayúsculas; subir contraste/tamaño (AA). Los iconos del header (size-9, gris) son bajos de contraste.
- Iconos con `aria-label` sí; revisar foco visible en los chips/checkboxes del sidebar.
- `prefers-reduced-motion`: revisar partículas/estrellas/meteoros (TwinklingStars, MeteorShower) — hay que respetarlo.
- No hay `<img>` en home; en fichas las imágenes tienen alt (genérico, ver A5).

### A10. Modo desarrollo vs producción
- En esta copia (dev server) el HTML trae `data-astro-source-file` y se ve la toolbar de Astro (píldora oscura flotante); además el dev server bloquea hosts desconocidos ("Blocked request. This host… not allowed") — por eso para probar por túnel hubo que añadir `allowedHosts`. Nada de eso debería llegar a producción: entregar build estático (`npm run build` → `dist/`) o `astro preview`/nginx, con `SITE_URL` público.
- Validar con build: sitemap-index.xml y rss.xml se generan bien (en dev `/sitemap-index.xml` da 404; es normal).

---

## B. Datos de perfil y copy (i18n.ts + profile.json + metadatos)

Posicionamiento elegido tras revisar el mercado (Rung, dic 2026: 578 vacantes FDE; 98% trato con cliente, 80% APIs, 73% Python; en MX el título que usan es "Ingeniero de Soluciones de IA" — Accenture, BBVA, Microsoft, ElevenLabs MX):

- **EN: `AI Solutions Engineer`** · **ES: `Ingeniero de Soluciones de IA`**
- No usar como titular: "AI & Automation Developer", "Desarrollador de IA y automatización", "DevOps", "Desarrollador Python", "junior".
- "Forward Deployed Engineer" queda solo como variante de CV/LinkedIn para vacantes con ese nombre.

### B1. `frontend/src/data/profile.json`

- `role.es`: `Ingeniero de Soluciones de IA — Python, automatización con LLM e infraestructura`
- `role.en`: `AI Solutions Engineer — Python, LLM automation & infrastructure`
- `summary.es`: `Trabajo con clientes para construir y desplegar sistemas de IA: hablo con el cliente, entiendo el proceso y entrego la solución en producción. Desarrollador freelance.`
- `summary.en`: `I work with clients to build and deploy AI systems: I talk to the client, understand the process and deliver the solution to production. Freelance developer.`
- `about.es` (3 párrafos):
  1. `Me llamo Reynaldo Manzanilla. Estudio Ingeniería en Datos e Inteligencia Artificial (9.º semestre) e Ingeniería Informática con enfoque en ciberseguridad (3.er semestre). Trabajo como ingeniero de soluciones freelance.`
  2. `Empiezo hablando con el cliente: entiendo cómo opera, qué se hace a mano y qué necesita. Así he entregado reservas de lotes para Gran Bosques, reservas con QR para Casa Makech y la automatización de reportes del Motel El Jardín Secreto, además de sitios y apps para negocios locales.`
  3. `Construyo con Python (Django y FastAPI), Flutter, React y Astro, y flujos en n8n, LangChain y LangGraph. Después lo dejo corriendo: Ubuntu Server, Docker, Dokploy, Nginx como reverse proxy con TLS, DNS y respaldos, y modelos de código abierto con llama.cpp sobre dos GPU P100.`
- `about.en` (3 párrafos):
  1. `My name is Reynaldo Manzanilla. I'm studying Data & Artificial Intelligence Engineering (9th semester) and Computer Science Engineering with a cybersecurity focus (3rd semester). I work as a freelance solutions engineer.`
  2. `I start by talking to the client: understanding how they operate, what's done by hand and what they need. That's how I've delivered lot reservations for Gran Bosques, QR bookings for Casa Makech and automated campaign reporting for Motel El Jardín Secreto, plus websites and apps for local businesses.`
  3. `I build with Python (Django and FastAPI), Flutter, React and Astro, and workflows in n8n, LangChain and LangGraph. Then I run it: Ubuntu Server, Docker, Dokploy, Nginx as a reverse proxy with TLS, DNS and backups, and open-source models with llama.cpp on two P100 GPUs.`
- `skills` (5 grupos, en este orden):
  1. `id: "client-work"`, ES `Con el cliente` / EN `Client work`: Entendimiento del proceso (Process discovery) · Diseño de la solución (Solution design) · Implantación y soporte (Implementation & support)
  2. `id: "backend-data"`, ES `Backend y datos` / EN `Backend & data`: Python · Django · FastAPI · APIs REST · SQL · PostgreSQL · pandas · Git
  3. `id: "automation-ai"`, ES `Automatización e IA` / EN `AI automation`: n8n · LangChain · LangGraph · llama.cpp · Inferencia local de LLM (Local LLM inference) · APIs de OpenAI / Anthropic / Google (OpenAI / Anthropic / Google APIs)
  4. `id: "infrastructure"`, ES `Infraestructura y despliegue` / EN `Infrastructure & deployment`: Ubuntu Server · Docker · Docker Compose · Dokploy · Nginx (proxy inverso) (Nginx (reverse proxy)) · TLS / HTTPS · DNS · Respaldos (Backups) · GPU NVIDIA (NVIDIA GPUs)
  5. `id: "frontend-mobile"`, ES `Frontend y móvil` / EN `Frontend & mobile`: JavaScript / TypeScript · React · Astro · Tailwind · Dart / Flutter
- `infrastructure.es`: `Opero mi propia infraestructura: servicios en contenedores sobre Ubuntu Server con Docker y Dokploy, Nginx como reverse proxy con TLS, DNS y respaldos programados. También ejecuto modelos de código abierto con llama.cpp sobre dos GPU NVIDIA Tesla P100.`
- `infrastructure.en`: `I operate my own infrastructure: containerised services on Ubuntu Server with Docker and Dokploy, Nginx as a reverse proxy with TLS, DNS and scheduled backups. I also serve open-source models with llama.cpp on two NVIDIA Tesla P100 GPUs.`
- `education.es`: `Ingeniería en Datos e Inteligencia Artificial — Universidad IEU, 9.º semestre (2024–2027, previsto). Ingeniería Informática con enfoque en ciberseguridad, 3.er semestre.`
- `education.en`: `Data & Artificial Intelligence Engineering — Universidad IEU, 9th semester (2024–2027, expected). Computer Science Engineering with a cybersecurity focus, 3rd semester.`
- `languages.es`: `Español nativo · Inglés A2, en curso (lectura técnica fluida).`
- `languages.en`: `Native Spanish · English A2, in progress (fluent technical reading).`

### B2. `frontend/src/i18n.ts` — valores exactos

**EN**
```
"site.role": "AI Solutions Engineer"
"page.home.description": "Portfolio of Reynaldo Manzanilla, AI Solutions Engineer. I work with clients to build and deploy AI systems: Python backends, LLM automation and self-hosted infrastructure."
"page.work.description": "Work experience of Reynaldo Manzanilla, AI Solutions Engineer: client projects, Python development, AI automation and self-hosted infrastructure."
"page.blog.description": "Technical notes by Reynaldo Manzanilla on the systems he builds and operates: Django, Astro, automation and self-hosting."
"page.projects.description": "Projects by Reynaldo Manzanilla: client systems, open-source tools and self-hosted infrastructure."
"page.projects.subtitle": "Real systems running for clients and on my own server."
"page.search.description": "Search projects and posts by Reynaldo Manzanilla, AI Solutions Engineer."
"brand.label": ""
"home.skills": "Technologies and how I work"
"home.hero.headline": "I build and deploy AI systems for clients — from the first conversation to production."
"home.hero.proof": "I talk to the client, understand the process and ship the system: Python backends, web and Flutter apps, n8n and LLM automation. Then I run it on my own Ubuntu server with Docker, Nginx and two P100 GPUs. Two engineering degrees in progress: Data & AI, and Computer Science with a cybersecurity focus."
"home.connectText": "Open to remote solutions engineering, backend Python or platform roles, and freelance projects. Tizimín, Yucatán (UTC-6). I reply within 24 hours."
```

**ES**
```
"site.role": "Ingeniero de Soluciones de IA"
"page.home.description": "Portafolio de Reynaldo Manzanilla, ingeniero de soluciones de IA. Trabajo con clientes para construir y desplegar sistemas de IA: backends en Python, automatización con LLM e infraestructura propia."
"page.work.description": "Experiencia de Reynaldo Manzanilla, ingeniero de soluciones de IA: proyectos con clientes, desarrollo en Python, automatización con IA e infraestructura propia."
"page.blog.description": "Notas técnicas de Reynaldo Manzanilla sobre los sistemas que construye y opera: Django, Astro, automatización y servidor propio."
"page.projects.description": "Proyectos de Reynaldo Manzanilla: sistemas para clientes, herramientas open source e infraestructura propia."
"page.projects.subtitle": "Sistemas reales, de clientes y de mi propio servidor."
"page.search.description": "Buscar proyectos y publicaciones de Reynaldo Manzanilla, ingeniero de soluciones de IA."
"brand.label": ""
"home.skills": "Tecnologías y forma de trabajo"
"home.hero.headline": "Construyo y despliego sistemas de IA para clientes: de la primera conversación a producción."
"home.hero.proof": "Hablo con el cliente, entiendo el proceso y entrego el sistema: backends en Python, apps web y en Flutter, automatización con n8n y LLM. Y lo dejo corriendo en mi propio servidor Ubuntu con Docker, Nginx y dos GPU P100. Cursando dos ingenierías: Datos e IA, e Informática con enfoque en ciberseguridad."
"home.connectText": "Abierto a posiciones remotas de ingeniería de soluciones, backend Python o plataforma, y a proyectos freelance. Tizimín, Yucatán (UTC-6). Respondo en menos de 24 h."
```

### B3. Metadatos / títulos
- Títulos por página hoy: `Projects | Reynaldo Manzanilla | AI & Automation Developer` (largo y con el rol viejo). Cambiar a formato corto: `Projects — Reynaldo Manzanilla · AI Solutions Engineer` / `Proyectos — Reynaldo Manzanilla · Ingeniero de Soluciones de IA`; home: `Reynaldo Manzanilla — AI Solutions Engineer` / `Reynaldo Manzanilla — Ingeniero de Soluciones de IA`.
- `page.*.description` ya quedan en B2.
- `site.role` también se usa en las páginas legales; con el cambio queda bien.
- `<title>` actual de home: `Reynaldo Manzanilla | AI & Automation Developer`.

### B4. CV / LinkedIn
- `/cv/reynaldo-manzanilla-cv-en.pdf` → 404; `cv.ts` cae al PDF español. Generar el PDF EN (o dejar fallback asumido y documentado). El PDF ES responde 200 (54 KB).
- LinkedIn: el sitio ya lo muestra cuando `PUBLIC_LINKEDIN_URL` está definido. Dejar la variable documentada en README/`.env.example` y usarla en el deploy; si falta, desaparece del contacto.

---

## C. Lo que se corrige en el admin (BD) — no lo toca el agente

1. **Proyectos**: los 8 del seed son de prueba (Nova, Ruta Verde, Atlas, orm-playground, Karaoke Local, Command Palette, Cotizador Express, Marea Analytics). Reemplazar por los reales (Gran Bosques, Casa Makech, Motel El Jardín Secreto, ArtDistrinal, Camalam, TCBO, Tizibaches, Temporalmente-sin-nombre, servidor propio, portafolio, tizigo.shop, clientes locales). En cada uno: `title_en`, `summary_en`, `content_en` (hoy vacíos → las páginas EN muestran español), `date` real, `demo_url`/`repo_url` reales o vacíos (hoy hay un `https://facturacion-nova.example.com` que da 404), imágenes reales (hoy son Pillow con "Diseño de muestra · 1").
2. **Blog**: `title_en`, `summary_en`, `content_en` de cada post (hoy vacíos). Fechas correctas.
3. **Experiencia (Work)**: `role_en`, `content_en` (hoy vacíos). Además el rol está como descripción ("Desarrollo e integración de agentes de IA") en lugar de un cargo. La fecha fin de UBSS (Oct 2026) está bien si ya terminó.
4. **Tags/Stack**: normalizar idioma (hoy "Diseño", "Facturación", "Mapas" conviven con "Open Data", "Analytics"). No meter tecnologías en Tags si ya van en Stack (hoy Django/Python se repiten en ambos; la UI ya dedupe en fichas).

---

## D. Pendientes que no dependen del repo

- Dominio público / `SITE_URL` (hoy `https://wooz27.github.io` no existe → 404; el canonical cae ahí si falta la variable).
- Deploy: build de producción servido estático (no dev server) y `PUBLIC_API_URL` público para las imágenes.
- `ALLOWED_HOSTS` y `CORS_ALLOWED_ORIGINS` con el dominio real.
- PDF EN del CV.
- Revisar si se queda "Downloads CV" en el hero y "View projects" como primario (hoy sí).

---

## E. Verificación sugerida para después de los cambios

- `npm run build` con Node ≥22.23.4; revisar que `dist/` no contenga `localhost`, `example.com`, `github.com/rey`, `software & systems`, `junior`, `8 systems`/`8 sistemas` en textos estáticos.
- Capturas 1440/390 en `/`, `/es`, `/projects`, una ficha, `/blog`, un post, `/work`, `/search` en ambos idiomas (verificar que no quede texto en español en EN y viceversa en los textos fijos).
- `/cv/reynaldo-manzanilla-cv-es.pdf` y `-en.pdf` → 200; `/experience` y `/es/experience` → 301/200 a `/work`.
- `sitemap-index.xml` y `rss.xml` → 200 en build.
- Consola del navegador sin errores; revisar contador de /projects sin el flash de "0".

## F. Herramientas que pueden ayudar (si hacen falta)

- Node 26 ya está en la máquina (`/home/wooz/.hermes/tools/node-26.12.1-linux-x64/bin`) — el npm del sistema usa Node 22.22.3 y Astro 7 lo rechaza.
- Para capturas/QA: Playwright o Chrome DevTools (1440×900 y 390×844, full-page) y Lighthouse/axe para contraste y accesibilidad.
- Django local: `backend/.venv/bin/python manage.py seed` (datos demo), API en `/api/projects|posts|work`.
- Nota: `astro dev` bloquea hosts desconocidos (403 "Blocked request. This host … is not allowed"); si se prueba por túnel, añadir `vite.server.allowedHosts` o usar preview del build.
