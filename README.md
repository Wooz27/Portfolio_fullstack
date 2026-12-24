# Portfolio Fullstack

Portfolio personal fullstack: una API y panel de administración en **Django + Django REST Framework** y un frontend basado en la plantilla **Astro Sphere** (Astro + Tailwind CSS + SolidJS).

El proyecto está en pleno desarrollo. El backend ya expone las APIs base del portfolio; el frontend todavía conserva la base de la plantilla y tiene pendientes la actualización de dependencias, la internacionalización (ES/EN), la integración completa con la API y la limpieza de contenidos de demostración.

## Stack

- **Backend:** Python, Django 6.1, Django REST Framework 3.18, django-cors-headers, Pillow, SQLite (desarrollo).
- **Frontend:** Astro, TypeScript, Tailwind CSS, SolidJS, Fuse.js (heredado de Astro Sphere; pendiente de actualización de versiones).
- **Contenedores:** Docker Compose con un servicio de backend y otro de frontend.
- **Base de datos de pruebas:** SQLite con un comando `seed` que genera datos e imágenes falsas.

## Estructura del repositorio

```text
.
├── docker-compose.yml
├── .env                    # variables de entorno locales (ignorado por git)
├── backend/
│   ├── config/             # settings, urls, wsgi/asgi
│   ├── projects/           # proyectos + imágenes (antes app "backend")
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
    ├── public/
    ├── package.json
    ├── Dockerfile
    └── README.md           # README original de la plantilla
```

## Frontend y créditos de la plantilla

El frontend parte de **Astro Sphere**, creado por **Mark Horn** ([@markhorn-dev](https://github.com/markhorn-dev)):
- Repositorio original: <https://github.com/markhorn-dev/astro-sphere>
- Licencia: **MIT** (ver `frontend/LICENSE`).

Se incluyó como base del portfolio dentro de `frontend/` y de momento solo se le agregó la configuración de Docker (`frontend/Dockerfile` y `.dockerignore`) y su servicio en `docker-compose.yml`. La plantilla original es de 2024, por lo que queda pendiente actualizar sus dependencias principales (Astro 4 → 7, Tailwind 3 → 4, SolidJS y plugins de Astro), limpiar archivos de demo y conectarla a la API.

### Pendientes conocidos del frontend

- Actualizar versiones y adaptar la configuración a Astro 7 / Tailwind 4.
- Añadir selector de idioma inglés/español.
- Conectar las páginas de inicio, proyectos, blog, trabajo, búsqueda y RSS a la API de Django.
- Mostrar los campos extra que ya expone el backend (`stack`, `draft`, imágenes, `code_fragments`, `work`).
- Reemplazar los contenidos de demostración y limpiar restos de la plantilla (lockfile duplicado, assets de demo, script de lint roto).

## Backend: qué se ha agregado hasta ahora

El backend se organizó en apps de Django por dominio, todas encapsuladas bajo `backend/`:

- **`projects`**: modelo `Project` con `title`, `slug`, `summary`, `content`, `date`, `type`, `tags`, `stack`, `demo_url`, `repo_url` y `draft`; modelo `Image` asociado.
- **`blog`**: modelo `Post` con `title`, `slug`, `summary`, `content`, `tags`, `stack`, `draft`, fechas; modelos `Image` y `CodeFragment`.
- **`work`**: modelo `Work` con `company`, `role`, `date_start`, `date_end` y `content`.
- **`tags`**: modelos globales `Tag` y `Stack` compartidos mediante relaciones muchos-a-muchos con proyectos y posts.
- **Panel de administración** registrado para todos los modelos.
- **Seed idempotente** (`python manage.py seed`): crea 8 proyectos, 5 posts, 4 trabajos, tags, stacks e imágenes PNG generadas con Pillow.

### API

| Método | Endpoint | Descripción |
| --- | --- | --- |
| GET | `/api/projects/` | Lista de proyectos publicados. Filtros: `?type=`, `?tag=`, `?stack=` |
| GET | `/api/projects/<slug>/` | Detalle de proyecto por slug |
| GET | `/api/posts/` | Lista de posts publicados. Filtros: `?tag=`, `?stack=` |
| GET | `/api/posts/<slug>/` | Detalle de post por slug |
| GET | `/api/work/` | Experiencia laboral |

Las respuestas ya usan los nombres que consume el frontend: `title`, `summary`, `date`, `content`, `slug`, `tags`, `stack`, `draft`, `demoUrl`, `repoUrl`, `images`, `code_fragments`, `dateStart`/`dateEnd`, etc. Los listados devuelven datos ligeros y los detalles incluyen contenido e imágenes.

### Configuración

- CORS habilitado para `http://localhost:4321` (configurable por entorno).
- `SECRET_KEY`, `DEBUG`, `ALLOWED_HOSTS`, `CORS_ALLOWED_ORIGINS` y `PUBLIC_API_URL` se leen de `.env`.
- Migraciones generadas para `tags`, `projects`, `blog` y `work`.

## Cómo ejecutar

### Local

```bash
# Backend
cd backend
.venv/bin/python manage.py migrate
.venv/bin/python manage.py seed
.venv/bin/python manage.py runserver

# Frontend (en otra terminal)
cd frontend
npm install
npm run dev
```

El backend queda en `http://localhost:8000` y el frontend en `http://localhost:4321`.

### Docker

```bash
docker compose up --build
```

Necesitas un archivo `.env` en la raíz (no se sube a git). Variables esperadas:

```dotenv
SECRET_KEY=django-insecure-dev-change-me
DEBUG=1
ALLOWED_HOSTS=localhost,127.0.0.1,0.0.0.0,backend
CORS_ALLOWED_ORIGINS=http://localhost:4321
PUBLIC_API_URL=http://localhost:8000/api
```

## Estado del proyecto

Proyecto en desarrollo activo. Aún faltan varios cambios, especialmente en el frontend (actualización de versiones, internacionalización, conexión con la API y limpieza), además de pulir el backend y añadir nuevas funcionalidades.
