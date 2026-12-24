import profile from "@data/profile.json"

export type Lang = "en" | "es";

const en: Record<string, string> = {
  "page.home.title": "Home",
  "page.home.description": "Portfolio of Reynaldo Manzanilla, AI and automation developer.",
  "page.work.title": "Experience",
  "page.work.description": "Work experience and freelance projects.",
  "page.blog.title": "Blog",
  "page.blog.description": "Notes on development, automation and AI.",
  "page.projects.title": "Projects",
  "page.projects.description": "Projects I have worked on.",
  "page.search.title": "Search",
  "page.search.description": "Search posts and projects by keyword.",

  "pageTitle.home": "Home | {site}",
  "pageTitle.work": "Experience | {site}",
  "pageTitle.blog": "Blog | {site}",
  "pageTitle.projects": "Projects | {site}",
  "pageTitle.search": "Search | {site}",

  "nav.home": "Home",
  "nav.work": "Experience",
  "nav.blog": "Blog",
  "nav.projects": "Projects",

  "header.searchAria": "Search posts and projects",
  "header.rssAria": "RSS feed",
  "header.themeAria": "Toggle light and dark theme",
  "header.drawerAria": "Toggle menu",
  "lang.toggleAria": "Switch language to Spanish",
  "brand.label": "AI and automation",

  "footer.backToTop": "Back to top",
  "footer.systems": "All systems normal",
  "footer.terms": "Terms",
  "footer.privacy": "Privacy",
  "footer.rights": "All rights reserved",

  "home.greeting": "Hello, I'm",
  "home.readBlog": "Read my blog",
  "home.viewWork": "View my experience",
  "home.infrastructureTitle": "AI infrastructure",
  "home.educationTitle": "Education",
  "home.languagesTitle": "Languages",
  "home.recentPosts": "Recent posts",
  "home.allPosts": "All posts",
  "home.recentProjects": "Recent projects",
  "home.allProjects": "All projects",
  "home.skills": "Technologies I work with",
  "home.builtNote": "This portfolio is built with Astro and Django.",
  "home.connect": "Contact",
  "home.connectText": "If you'd like to talk about a project or AI automation, you can email me.",
  "home.locationLabel": "Location",
  "home.phoneLabel": "Phone",

  "article.backToBlog": "Back to blog",
  "article.backToProjects": "Back to projects",
  "article.minRead": "min read",
  "article.seeDemo": "See Demo",
  "article.seeRepository": "See Repository",
  "article.prev": "Prev",
  "article.next": "Next",
  "article.stack": "Stack",
  "article.tags": "Tags",
  "article.code": "Code snippets",

  "search.placeholder": "What are you looking for?",
  "search.results": "Found {count} results for '{query}'",
  "search.searchPosts": "Search posts",
  "search.searchProjects": "Search projects",
  "search.tags": "Tags",
  "search.showing": "Showing {shown} of {total} {type}",
  "search.ascending": "Ascending",
  "search.descending": "Descending",
  "entries.posts": "posts",
  "entries.projects": "projects",

  "card.post": "post",
  "card.project": "project",

  "legal.lastUpdated": "Last updated:",
  "legal.description": "{title} for {site}",

  "work.present": "Present",
};

const es: Record<string, string> = {
  "page.home.title": "Inicio",
  "page.home.description": "Portafolio de Reynaldo Manzanilla, desarrollador de inteligencia artificial y automatización.",
  "page.work.title": "Experiencia",
  "page.work.description": "Experiencia laboral y proyectos freelance.",
  "page.blog.title": "Blog",
  "page.blog.description": "Notas sobre desarrollo, automatización e inteligencia artificial.",
  "page.projects.title": "Proyectos",
  "page.projects.description": "Proyectos en los que he trabajado.",
  "page.search.title": "Buscar",
  "page.search.description": "Busca publicaciones y proyectos por palabra clave.",

  "pageTitle.home": "Inicio | {site}",
  "pageTitle.work": "Experiencia | {site}",
  "pageTitle.blog": "Blog | {site}",
  "pageTitle.projects": "Proyectos | {site}",
  "pageTitle.search": "Buscar | {site}",

  "nav.home": "Inicio",
  "nav.work": "Experiencia",
  "nav.blog": "Blog",
  "nav.projects": "Proyectos",

  "header.searchAria": "Buscar publicaciones y proyectos",
  "header.rssAria": "Feed RSS",
  "header.themeAria": "Cambiar tema claro y oscuro",
  "header.drawerAria": "Abrir o cerrar menú",
  "lang.toggleAria": "Cambiar idioma a inglés",
  "brand.label": "IA y automatización",

  "footer.backToTop": "Volver arriba",
  "footer.systems": "Todos los sistemas en orden",
  "footer.terms": "Términos",
  "footer.privacy": "Privacidad",
  "footer.rights": "Todos los derechos reservados",

  "home.greeting": "Hola, soy",
  "home.readBlog": "Leer el blog",
  "home.viewWork": "Ver mi experiencia",
  "home.infrastructureTitle": "Infraestructura de IA",
  "home.educationTitle": "Formación",
  "home.languagesTitle": "Idiomas",
  "home.recentPosts": "Publicaciones recientes",
  "home.allPosts": "Todas las publicaciones",
  "home.recentProjects": "Proyectos recientes",
  "home.allProjects": "Todos los proyectos",
  "home.skills": "Tecnologías que uso",
  "home.builtNote": "Este portafolio está hecho con Astro y Django.",
  "home.connect": "Contacto",
  "home.connectText": "Si quieres hablar de un proyecto o de automatización con IA, puedes escribirme.",
  "home.locationLabel": "Ubicación",
  "home.phoneLabel": "Teléfono",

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

  "search.placeholder": "¿Qué estás buscando?",
  "search.results": "Se encontraron {count} resultados para '{query}'",
  "search.searchPosts": "Buscar publicaciones",
  "search.searchProjects": "Buscar proyectos",
  "search.tags": "Etiquetas",
  "search.showing": "Mostrando {shown} de {total} {type}",
  "search.ascending": "Ascendente",
  "search.descending": "Descendente",
  "entries.posts": "publicaciones",
  "entries.projects": "proyectos",

  "card.post": "publicación",
  "card.project": "proyecto",

  "legal.lastUpdated": "Última actualización:",
  "legal.description": "{title} de {site}",

  "work.present": "Presente",
};

function addProfileKeys(dict: Record<string, string>, lang: Lang) {
  dict["home.tagline"] = profile.role[lang]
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

export const dictionaries: Record<Lang, Record<string, string>> = { en, es };

export function translate(
  lang: Lang,
  key: string,
  params?: Record<string, string | number>,
): string {
  let value = dictionaries[lang][key] ?? dictionaries.en[key] ?? key;
  if (params) {
    for (const [name, replacement] of Object.entries(params)) {
      value = value.replaceAll(`{${name}}`, String(replacement));
    }
  }
  return value;
}
