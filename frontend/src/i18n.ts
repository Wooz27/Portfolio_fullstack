import profile from "@data/profile.json"

export type Lang = "en" | "es"

const en: Record<string, string> = {
  "site.role": "AI & Automation Developer",

  "page.home.title": "Home",
  "page.home.description":
    "Portfolio of Reynaldo Manzanilla, AI & Automation Developer. AI agents, web systems and automation for operations.",
  "page.work.title": "Experience",
  "page.work.description":
    "Work experience of Reynaldo Manzanilla, AI & Automation Developer: freelance projects, AI agents and automation.",
  "page.blog.title": "Blog",
  "page.blog.description":
    "Technical notes by Reynaldo Manzanilla, AI & Automation Developer, on what I build and operate.",
  "page.blog.subtitle": "Technical notes on what I build and operate.",
  "page.projects.title": "Projects",
  "page.projects.description":
    "Systems by Reynaldo Manzanilla, AI & Automation Developer, that replace manual data entry and spreadsheets.",
  "page.projects.subtitle": "Systems that replace manual data entry and spreadsheets.",
  "page.search.title": "Search",
  "page.search.description":
    "Search projects and posts by Reynaldo Manzanilla, AI & Automation Developer.",

  "nav.home": "Home",
  "nav.work": "Experience",
  "nav.blog": "Blog",
  "nav.projects": "Projects",

  "header.searchAria": "Search posts and projects",
  "header.rssAria": "RSS feed",
  "header.themeAria": "Toggle light and dark theme",
  "header.drawerAria": "Toggle menu",
  "lang.toggleAria": "Switch language to Spanish",
  "brand.label": "software & systems",

  "footer.backToTop": "Back to top",
  "footer.terms": "Terms",
  "footer.privacy": "Privacy",
  "footer.rights": "All rights reserved",

  "home.hero.headline":
    "AI agents and web systems that reduce manual work.",
  "home.hero.proof":
    "8 systems delivered to local businesses, one app published on Google Play, and my own Ubuntu server running open-source LLMs on two P100 GPUs.",
  "home.cta.projects": "View projects",
  "home.cta.cv": "Download CV",
  "home.cta.contact": "Contact",
  "home.recentPosts": "Recent posts",
  "home.allPosts": "All posts",
  "home.recentProjects": "Recent projects",
  "home.allProjects": "All projects",
  "home.skills": "Technologies I use",
  "home.builtNote": "This portfolio is built with Astro and Django.",
  "home.connect": "Contact",
  "home.connectText":
    "Available for junior remote roles and freelance projects. Tizimín, Yucatán (UTC-6). I reply within 24 hours.",
  "home.locationLabel": "Location",
  "home.whatsappLabel": "WhatsApp",
  "home.infrastructureTitle": "Own server",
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
  "article.coverAlt": "Cover image of {title}",
  "article.galleryAlt": "Image {index} from {title}",

  "search.placeholder": "What are you looking for?",
  "search.results": "Found {count} results for '{query}'",
  "search.searchPosts": "Search posts",
  "search.searchProjects": "Search projects",
  "search.tags": "Tags",
  "search.showing": "Showing {shown} of {total} {type}",
  "search.ascending": "Ascending",
  "search.descending": "Descending",
  "search.clear": "Clear search",
  "entries.posts": "posts",
  "entries.projects": "projects",

  "card.post": "post",
  "card.project": "project",
  "card.tags": "Tags",
  "card.stack": "Stack",

  "legal.lastUpdated": "Last updated:",
  "legal.description": "{title} for {site}. {role}.",

  "work.present": "Present",
}

const es: Record<string, string> = {
  "site.role": "Desarrollador de IA y automatización",

  "page.home.title": "Inicio",
  "page.home.description":
    "Portafolio de Reynaldo Manzanilla, desarrollador de IA y automatización. Agentes de IA, sistemas web y automatización para operaciones.",
  "page.work.title": "Experiencia",
  "page.work.description":
    "Experiencia laboral de Reynaldo Manzanilla, desarrollador de IA y automatización: proyectos freelance, agentes de IA y automatización.",
  "page.blog.title": "Blog",
  "page.blog.description":
    "Notas técnicas de Reynaldo Manzanilla, desarrollador de IA y automatización, sobre lo que construyo y opero.",
  "page.blog.subtitle": "Notas técnicas de lo que construyo y opero.",
  "page.projects.title": "Proyectos",
  "page.projects.description":
    "Sistemas de Reynaldo Manzanilla, desarrollador de IA y automatización, que reemplazan captura manual y hojas de cálculo.",
  "page.projects.subtitle": "Sistemas que reemplazan captura manual y hojas de cálculo.",
  "page.search.title": "Buscar",
  "page.search.description":
    "Buscar proyectos y publicaciones de Reynaldo Manzanilla, desarrollador de IA y automatización.",

  "nav.home": "Inicio",
  "nav.work": "Experiencia",
  "nav.blog": "Blog",
  "nav.projects": "Proyectos",

  "header.searchAria": "Buscar publicaciones y proyectos",
  "header.rssAria": "Feed RSS",
  "header.themeAria": "Cambiar tema claro y oscuro",
  "header.drawerAria": "Abrir o cerrar menú",
  "lang.toggleAria": "Cambiar idioma a inglés",
  "brand.label": "software y sistemas",

  "footer.backToTop": "Volver arriba",
  "footer.terms": "Términos",
  "footer.privacy": "Privacidad",
  "footer.rights": "Todos los derechos reservados",

  "home.hero.headline":
    "Agentes de IA y sistemas web para reducir trabajo manual.",
  "home.hero.proof":
    "8 sistemas entregados a negocios locales, una app publicada en Google Play y un servidor propio con dos GPU P100 para modelos de código abierto.",
  "home.cta.projects": "Ver proyectos",
  "home.cta.cv": "Descargar CV",
  "home.cta.contact": "Contacto",
  "home.recentPosts": "Publicaciones recientes",
  "home.allPosts": "Todas las publicaciones",
  "home.recentProjects": "Proyectos recientes",
  "home.allProjects": "Todos los proyectos",
  "home.skills": "Tecnologías que uso",
  "home.builtNote": "Este portafolio está hecho con Astro y Django.",
  "home.connect": "Contacto",
  "home.connectText":
    "Disponible para puestos remotos junior y proyectos freelance. Tizimín, Yucatán (UTC-6). Respondo en menos de 24 h.",
  "home.locationLabel": "Ubicación",
  "home.whatsappLabel": "WhatsApp",
  "home.infrastructureTitle": "Servidor propio",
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
  "article.coverAlt": "Imagen de portada de {title}",
  "article.galleryAlt": "Imagen {index} de {title}",

  "search.placeholder": "¿Qué estás buscando?",
  "search.results": "Se encontraron {count} resultados para '{query}'",
  "search.searchPosts": "Buscar publicaciones",
  "search.searchProjects": "Buscar proyectos",
  "search.tags": "Etiquetas",
  "search.showing": "Mostrando {shown} de {total} {type}",
  "search.ascending": "Ascendente",
  "search.descending": "Descendente",
  "search.clear": "Limpiar búsqueda",
  "entries.posts": "publicaciones",
  "entries.projects": "proyectos",

  "card.post": "publicación",
  "card.project": "proyecto",
  "card.tags": "Etiquetas",
  "card.stack": "Stack",

  "legal.lastUpdated": "Última actualización:",
  "legal.description": "{title} de {site}. {role}.",

  "work.present": "Presente",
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
