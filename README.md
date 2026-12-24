# Portfolio Fullstack

Portafolio personal de Reynaldo Isai Manzanilla Arjona, desarrollador de inteligencia artificial y automatización. Incluye una API y panel de administración en **Django + Django REST Framework** y un frontend basado en **Astro Sphere** (Astro, Tailwind CSS y SolidJS).

El proyecto sigue en desarrollo. El backend expone las APIs base de proyectos, blog y experiencia; el frontend ya consume esas APIs, actualiza sus dependencias principales y tiene selector de idioma español/inglés. Los proyectos reales se irán registrando uno por uno en la base de datos desde el panel o la API.

## Stack

- **Backend:** Python, Django 6.1, Django REST Framework 3.18, django-cors-headers, Pillow, SQLite (desarrollo).
- **Frontend:** Astro 7, TypeScript, Tailwind CSS 4, SolidJS, Fuse.js, marked.
- **Contenedores:** Docker Compose con servicios de backend y frontend.
- **Datos de prueba:** comando `seed` manual con proyectos de ejemplo, posts, experiencia y portadas generadas con Pillow.

## Estructura del repositorio

```text
.
├── docker-compose.yml
├── .env                    # variables de entorno locales (ignorado por git)
├── backend/
│   ├── config/             # settings, urls, wsgi/asgi
│   ├── projects/           # proyectos + imágenes
│   ├── blog/               # posts, imágenes y fragmentos de código
│   ├── work/               # experiencia laboral
│   ├── tags/               # catálogos globales Tag y Stack
│   ├── manage.py
│   ├── requirements.txt
│   ├── Dockerfile
│   ├── media/              # archivos subidos/generados por la seed
│   └── db.sqlite3
└── frontend/
    ├── src/
    │   ├── data/profile.json   # datos del CV que no viven en la base de datos
    │   ├── i18n.ts             # textos de interfaz en inglés y español
    │   └── ...
    ├── public/
    ├── package.json
    ├── Dockerfile
    └── README.md               # README original de la plantilla
```

## Frontend y créditos de la plantilla

El frontend parte de **Astro Sphere**, creado por **Mark Horn** ([@markhorn-dev](https://github.com/markhorn-dev)):
- Repositorio original: <https://github.com/markhorn-dev/astro-sphere>
- Licencia: **MIT** (ver `frontend/LICENSE`).

### Cambios agregados al frontend

- Dependencias actualizadas a Astro 7, Tailwind CSS 4, TypeScript 6 y plugins compatibles.
- Corrección de `tsconfig.json` sin `baseUrl` y con soporte para JSON.
- Selector de idioma ES/EN en header y drawer, con persistencia en `localStorage`.
- Páginas de inicio, proyectos, blog, experiencia, búsqueda y RSS conectadas a la API de Django.
- Soporte para `stack`, `draft`, imágenes y `code_fragments` en tarjetas y detalles.
- Datos del CV que no están en la base de datos (perfil, competencias, infraestructura, formación e idiomas) en `frontend/src/data/profile.json`.
- Limpieza de contenidos de demostración, lockfile duplicado, assets de demo y script de lint roto.
- Icono de Facebook en lugar de Twitter/X en la lista de redes sociales.
- Configuración dinámica por variables de entorno para URL del sitio, puertos, API, metadata y redes.

## Backend: qué incluye

El backend está organizado en apps de Django bajo `backend/`:

- **`projects`**: modelo `Project` con `title`, `slug`, `summary`, `content`, `date`, `type`, `tags`, `stack`, `demo_url`, `repo_url` y `draft`; modelo `Image` asociado.
- **`blog`**: modelo `Post` con `title`, `slug`, `summary`, `content`, `tags`, `stack`, `draft`, fechas; modelos `Image` y `CodeFragment`.
- **`work`**: modelo `Work` con `company`, `role`, `date_start`, `date_end` y `content`.
- **`tags`**: modelos globales `Tag` y `Stack` compartidos mediante relaciones muchos-a-muchos con proyectos y posts.
- **Panel de administración** registrado para todos los modelos.
- **Seed manual** (`python manage.py seed`): proyectos de ejemplo, posts, trabajos basados en el CV, tags, stacks e imágenes PNG generadas con Pillow. **No se ejecuta automáticamente** en Docker ni al arrancar el servidor.

### API

| Método | Endpoint | Descripción |
| --- | --- | --- |
| GET | `/api/projects/` | Lista de proyectos publicados. Filtros: `?type=`, `?tag=`, `?stack=` |
| GET | `/api/projects/<slug>/` | Detalle de proyecto por slug |
| GET | `/api/posts/` | Lista de posts publicados. Filtros: `?tag=`, `?stack=` |
| GET | `/api/posts/<slug>/` | Detalle de post por slug |
| GET | `/api/work/` | Experiencia laboral |

Los listados devuelven datos ligeros y los detalles incluyen contenido, imágenes y fragmentos de código. Los nombres de campo (`title`, `summary`, `date`, `tags`, `stack`, `demoUrl`, `repoUrl`, `dateStart`, `dateEnd`, etc.) coinciden con lo que consume el frontend.

## Configuración por entorno

Todo se configura en el `.env` de la raíz. En local, Astro también lee ese archivo; en Docker Compose las variables se inyectan a los servicios. Si una variable de URL queda vacía, se calcula a partir de los puertos.

| Variable | Uso |
| --- | --- |
| `BACKEND_PORT` / `FRONTEND_PORT` | Puertos internos y publicados para backend y frontend |
| `HOST_BIND` | Interfaz del host donde se publican los puertos |
| `FRONTEND_HOST` | Host donde escucha Astro (`0.0.0.0` para Docker) |
| `SITE_URL` | URL pública del sitio para canonical, sitemap y RSS |
| `PUBLIC_API_URL` | URL completa de la API; si está vacía usa `http://localhost:<BACKEND_PORT>/api` |
| `SECRET_KEY`, `DEBUG`, `ALLOWED_HOSTS` | Configuración de Django |
| `CORS_ALLOWED_ORIGINS` | Orígenes permitidos; si está vacío usa `http://localhost:<FRONTEND_PORT>` |
| `PUBLIC_BRAND_LABEL`, `PUBLIC_SITE_TITLE`, `PUBLIC_SITE_DESCRIPTION`, `PUBLIC_SITE_AUTHOR` | Frase de marca y metadata del sitio |
| `PUBLIC_EMAIL`, `PUBLIC_GITHUB_URL`, `PUBLIC_LINKEDIN_URL`, `PUBLIC_FACEBOOK_URL` y sus `*_USER`/`*_LABEL` | Datos de contacto y redes |
| `PUBLIC_LOCATION`, `PUBLIC_PHONE` | Ubicación y teléfono mostrados en contacto |

## Cómo ejecutar

### Local

```bash
# Backend
cd backend
.venv/bin/python manage.py migrate
.venv/bin/python manage.py runserver

# Frontend (en otra terminal)
cd frontend
npm install
npm run dev
```

El backend queda en `http://localhost:8000` y el frontend en `http://localhost:4321`. Si quieres datos de ejemplo, ejecuta manualmente `python backend/manage.py seed` (no es automático). Para generar el build (`npm run build`) necesitas Node 22.23.4 o superior y el backend en ejecución, porque Astro consulta la API durante el build.

### Docker

```bash
docker compose up --build
```

Variables de `.env` de referencia:

```dotenv
BACKEND_PORT=8000
FRONTEND_PORT=4321
HOST_BIND=0.0.0.0
FRONTEND_HOST=0.0.0.0

SECRET_KEY=django-insecure-dev-change-me
DEBUG=1
ALLOWED_HOSTS=localhost,127.0.0.1,0.0.0.0,backend
CORS_ALLOWED_ORIGINS=

SITE_URL=
PUBLIC_API_URL=
PUBLIC_SITE_TITLE=Reynaldo Manzanilla
PUBLIC_SITE_DESCRIPTION=Desarrollador de inteligencia artificial y automatización. Agentes de IA, modelos de lenguaje y desarrollo full stack.
PUBLIC_SITE_AUTHOR=Reynaldo Isai Manzanilla Arjona
PUBLIC_EMAIL=reymanz7000@gmail.com
PUBLIC_GITHUB_URL=https://github.com/Wooz27
PUBLIC_GITHUB_USER=Wooz27
PUBLIC_LINKEDIN_URL=
PUBLIC_LINKEDIN_USER=
PUBLIC_FACEBOOK_URL=
PUBLIC_FACEBOOK_USER=
PUBLIC_LOCATION=Tizimín, Yucatán, México
PUBLIC_PHONE=+52 986 100 0223
```

## Estado del proyecto

En desarrollo activo. Los proyectos reales se darán de alta uno por uno en la base de datos; el CV se refleja en la experiencia y en `frontend/src/data/profile.json`. Quedan pendientes más contenidos, ajustes visuales y nuevas funcionalidades.
