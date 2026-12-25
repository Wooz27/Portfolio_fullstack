import profile from "@data/profile.json"

export type Lang = "en" | "es"

const en: Record<string, string> = {
  "site.role": "AI Solutions Engineer",
  "site.tabTagline": "AI and tech solutions",

  "page.home.title": "Home",
  "page.home.description":
    "Portfolio of Reynaldo Manzanilla, AI Solutions Engineer. I work with clients to build and deploy AI systems: Python backends, LLM automation and self-hosted infrastructure.",
  "page.work.title": "Experience",
  "page.work.description":
    "Work experience of Reynaldo Manzanilla, AI Solutions Engineer: client projects, Python development, AI automation and self-hosted infrastructure.",
  "page.blog.title": "Blog",
  "page.blog.description":
    "Technical notes by Reynaldo Manzanilla on the systems he builds and operates: Django, Astro, automation and self-hosting.",
  "page.blog.subtitle": "Technical notes on what I build and operate.",
  "page.projects.title": "Projects",
  "page.projects.description":
    "Projects by Reynaldo Manzanilla: client systems, open-source tools and self-hosted infrastructure.",
  "page.projects.subtitle": "Real systems running for clients and on my own server.",
  "page.search.title": "Search",
  "page.search.description":
    "Search projects and posts by Reynaldo Manzanilla, AI Solutions Engineer.",
  "page.contact.title": "Contact",
  "page.contact.description":
    "Get in touch with Reynaldo Manzanilla for remote engineering roles, AI systems, or freelance projects.",
  "page.contact.subtitle": "Direct channels for projects, collaborations, and remote roles.",

  "contact.directTitle": "Direct contact",
  "contact.linksTitle": "Profiles and links",
  "contact.detailsTitle": "Details",
  "contact.cvPrompt": "Need my resume in PDF?",

  "nav.home": "Home",
  "nav.work": "Experience",
  "nav.blog": "Blog",
  "nav.projects": "Projects",
  "nav.contact": "Contact",

  "header.searchAria": "Search posts and projects",
  "header.rssAria": "RSS feed",
  "header.themeAria": "Toggle light and dark theme",
  "header.drawerAria": "Toggle menu",
  "lang.toggleAria": "Switch language to Spanish",
  "brand.label": "AI Solutions",

  "footer.backToTop": "Back to top",
  "footer.terms": "Terms",
  "footer.privacy": "Privacy",
  "footer.rights": "All rights reserved",

  "home.hero.greeting": "Hi, I'm",
  "home.hero.subtitle":
    "AI Solutions Engineer. I build and ship custom AI software.",
  "home.cta.projects": "View projects",
  "home.cta.cv": "Download CV",
  "home.cta.contact": "Contact",
  "home.recentPosts": "Recent posts",
  "home.allPosts": "All posts",
  "home.recentProjects": "Recent projects",
  "home.allProjects": "All projects",
  "home.skills": "Technologies and how I work",
  "home.builtNote": "This portfolio is built with Astro and Django.",
  "home.connect": "Contact",
  "home.connectText":
    "Open to remote solutions engineering, backend Python or platform roles, and freelance projects. Tizimín, Yucatán (UTC-6). I reply within 24 hours.",
  "home.locationLabel": "Location",
  "home.whatsappLabel": "WhatsApp",
  "home.infrastructureTitle": "Self-hosted infrastructure",
  "home.educationTitle": "Education",
  "home.languagesTitle": "Languages",

  "article.backToBlog": "Back to blog",
  "article.backToProjects": "Back to projects",
  "article.minRead": "min read",
  "article.seeDemo": "See demo",
  "article.seeRepository": "See repository",
  "article.prev": "Prev",
  "article.next": "Next",
  "article.stack": "Stack",
  "article.tags": "Tags",
  "article.code": "Code snippets",
  "article.coverAlt": "Interface preview of {title}",
  "article.galleryAlt": "Screen {index} of {title}",

  "search.placeholder": "What are you looking for?",
  "search.hint": "Search across projects and technical notes, or pick a topic below.",
  "search.recent": "Recent projects and posts",
  "search.noResults": "No results found for '{query}'.",
  "search.results": "Found {count} results for '{query}'",
  "search.searchPosts": "Search posts",
  "search.searchProjects": "Search projects",
  "search.tags": "Tags",
  "search.showMoreTags": "Show all ({count})",
  "search.showLessTags": "Show fewer",
  "search.showing": "Showing {shown} of {total} {type}",
  "search.ascending": "Newest first",
  "search.descending": "Oldest first",
  "search.clear": "Clear search",
  "entries.posts": "posts",
  "entries.projects": "projects",

  "card.post": "post",
  "card.project": "project",
  "card.tags": "Tags",
  "card.stack": "Stack",
  "card.fallbackLangTitle": "Original content in Spanish",

  "legal.lastUpdated": "Last updated:",
  "legal.description": "{title} for {site}. {role}.",

  "work.present": "Present",

  "assistant.openAria": "Open chat with Lila",
  "assistant.closeAria": "Close chat with Lila",
  "assistant.resetAria": "Start a new conversation",
  "assistant.title": "Lila",
  "assistant.subtitle": "Blog and resume assistant",
  "assistant.welcome": "Hi, I'm Lila. Ask me about Reynaldo's blog articles, technical experience, stack, or CV.",
  "assistant.placeholder": "Ask a question...",
  "assistant.sendAria": "Send message",
  "assistant.sources": "Sources",
  "assistant.statusAnalyzing": "Understanding your question...",
  "assistant.errorNetwork": "Could not reach the assistant right now. Try again in a moment.",
  "assistant.promptIndex1": "What topics does this blog cover?",
  "assistant.promptIndex2": "What is Reynaldo's experience with AI?",
  "assistant.promptIndex3": "What backend and infra stack does he use?",
  "assistant.promptPost1": "Summarize this article",
  "assistant.promptPost2": "What stack is used in this post?",
  "assistant.promptPost3": "How does this relate to Reynaldo's experience?",
}

const es: Record<string, string> = {
  "site.role": "Ingeniero de Soluciones de IA",
  "site.tabTagline": "soluciones tech e IA",

  "page.home.title": "Inicio",
  "page.home.description":
    "Portafolio de Reynaldo Manzanilla, ingeniero de soluciones de IA. Trabajo con clientes para construir y desplegar sistemas de IA: backends en Python, automatización con LLM e infraestructura propia.",
  "page.work.title": "Experiencia",
  "page.work.description":
    "Experiencia de Reynaldo Manzanilla, ingeniero de soluciones de IA: proyectos con clientes, desarrollo en Python, automatización con IA e infraestructura propia.",
  "page.blog.title": "Blog",
  "page.blog.description":
    "Notas técnicas de Reynaldo Manzanilla sobre los sistemas que construye y opera: Django, Astro, automatización y servidor propio.",
  "page.blog.subtitle": "Notas técnicas de lo que construyo y opero.",
  "page.projects.title": "Proyectos",
  "page.projects.description":
    "Proyectos de Reynaldo Manzanilla: sistemas para clientes, herramientas open source e infraestructura propia.",
  "page.projects.subtitle": "Sistemas reales, de clientes y de mi propio servidor.",
  "page.search.title": "Buscar",
  "page.search.description":
    "Buscar proyectos y publicaciones de Reynaldo Manzanilla, ingeniero de soluciones de IA.",
  "page.contact.title": "Contacto",
  "page.contact.description":
    "Contacta a Reynaldo Manzanilla para posiciones remotas, sistemas de IA o proyectos freelance.",
  "page.contact.subtitle": "Canales directos para proyectos, colaboraciones y vacantes remotas.",

  "contact.directTitle": "Contacto directo",
  "contact.linksTitle": "Perfiles y enlaces",
  "contact.detailsTitle": "Datos",
  "contact.cvPrompt": "¿Necesitas mi CV en PDF?",

  "nav.home": "Inicio",
  "nav.work": "Experiencia",
  "nav.blog": "Blog",
  "nav.projects": "Proyectos",
  "nav.contact": "Contacto",

  "header.searchAria": "Buscar publicaciones y proyectos",
  "header.rssAria": "Feed RSS",
  "header.themeAria": "Cambiar tema claro y oscuro",
  "header.drawerAria": "Abrir o cerrar menú",
  "lang.toggleAria": "Cambiar idioma a inglés",
  "brand.label": "AI Solutions",

  "footer.backToTop": "Volver arriba",
  "footer.terms": "Términos",
  "footer.privacy": "Privacidad",
  "footer.rights": "Todos los derechos reservados",

  "home.hero.greeting": "Hola, soy",
  "home.hero.subtitle":
    "Ingeniero de Soluciones de IA. Construyo y despliego software a medida.",
  "home.cta.projects": "Ver proyectos",
  "home.cta.cv": "Descargar CV",
  "home.cta.contact": "Contacto",
  "home.recentPosts": "Publicaciones recientes",
  "home.allPosts": "Todas las publicaciones",
  "home.recentProjects": "Proyectos recientes",
  "home.allProjects": "Todos los proyectos",
  "home.skills": "Tecnologías y forma de trabajo",
  "home.builtNote": "Este portafolio está hecho con Astro y Django.",
  "home.connect": "Contacto",
  "home.connectText":
    "Abierto a posiciones remotas de ingeniería de soluciones, backend Python o plataforma, y a proyectos freelance. Tizimín, Yucatán (UTC-6). Respondo en menos de 24 h.",
  "home.locationLabel": "Ubicación",
  "home.whatsappLabel": "WhatsApp",
  "home.infrastructureTitle": "Infraestructura propia",
  "home.educationTitle": "Formación",
  "home.languagesTitle": "Idiomas",

  "article.backToBlog": "Volver al blog",
  "article.backToProjects": "Volver a proyectos",
  "article.minRead": "min de lectura",
  "article.seeDemo": "Ver demo",
  "article.seeRepository": "Ver repositorio",
  "article.prev": "Anterior",
  "article.next": "Siguiente",
  "article.stack": "Stack",
  "article.tags": "Etiquetas",
  "article.code": "Fragmentos de código",
  "article.coverAlt": "Vista de interfaz de {title}",
  "article.galleryAlt": "Pantalla {index} de {title}",

  "search.placeholder": "¿Qué estás buscando?",
  "search.hint": "Busca entre proyectos y notas técnicas, o elige un tema.",
  "search.recent": "Proyectos y publicaciones recientes",
  "search.noResults": "No se encontraron resultados para '{query}'.",
  "search.results": "Se encontraron {count} resultados para '{query}'",
  "search.searchPosts": "Buscar publicaciones",
  "search.searchProjects": "Buscar proyectos",
  "search.tags": "Etiquetas",
  "search.showMoreTags": "Ver todas ({count})",
  "search.showLessTags": "Ver menos",
  "search.showing": "Mostrando {shown} de {total} {type}",
  "search.ascending": "Más recientes",
  "search.descending": "Más antiguos",
  "search.clear": "Limpiar búsqueda",
  "entries.posts": "publicaciones",
  "entries.projects": "proyectos",

  "card.post": "publicación",
  "card.project": "proyecto",
  "card.tags": "Etiquetas",
  "card.stack": "Stack",
  "card.fallbackLangTitle": "Contenido original en español",

  "legal.lastUpdated": "Última actualización:",
  "legal.description": "{title} de {site}. {role}.",

  "work.present": "Presente",

  "assistant.openAria": "Abrir chat con Lila",
  "assistant.closeAria": "Cerrar chat con Lila",
  "assistant.resetAria": "Iniciar nueva conversación",
  "assistant.title": "Lila",
  "assistant.subtitle": "Asistente del blog y CV",
  "assistant.welcome": "Hola, soy Lila. Pregúntame sobre los artículos del blog, la experiencia técnica, el stack o el CV de Reynaldo.",
  "assistant.placeholder": "Escribe tu pregunta...",
  "assistant.sendAria": "Enviar mensaje",
  "assistant.sources": "Fuentes",
  "assistant.statusAnalyzing": "Analizando tu pregunta...",
  "assistant.errorNetwork": "No se pudo conectar con el asistente ahora mismo. Intenta de nuevo.",
  "assistant.promptIndex1": "¿Qué temas cubre este blog?",
  "assistant.promptIndex2": "¿Qué experiencia tiene Reynaldo con IA?",
  "assistant.promptIndex3": "¿Qué stack e infraestructura maneja?",
  "assistant.promptPost1": "Resume este artículo",
  "assistant.promptPost2": "¿Qué stack se usa en este post?",
  "assistant.promptPost3": "¿Qué experiencia tiene Reynaldo con esto?",
}

function addProfileKeys(dict: Record<string, string>, lang: Lang) {
  dict["home.about.heading"] = lang === "es" ? "Sobre mí" : "About"
  profile.about[lang].forEach((text, index) => {
    dict[`home.about.p${index + 1}`] = text
  })
  profile.skills.forEach((category) => {
    dict[`profile.skills.${category.id}.title`] = category.title[lang]
    category.items.forEach((item, index) => {
      dict[`profile.skills.${category.id}.item.${index}`] = item[lang]
    })
  })
  dict["home.infrastructure"] = profile.infrastructure[lang]
  dict["home.education"] = profile.education[lang]
  dict["home.languages"] = profile.languages[lang]
}

addProfileKeys(en, "en")
addProfileKeys(es, "es")

export const dictionaries: Record<Lang, Record<string, string>> = { en, es }

export function translate(
  lang: Lang,
  key: string,
  params?: Record<string, string | number>,
): string {
  let value = dictionaries[lang][key] ?? dictionaries.en[key] ?? key
  if (params) {
    for (const [name, replacement] of Object.entries(params)) {
      value = value.replaceAll(`{${name}}`, String(replacement))
    }
  }
  return value
}
