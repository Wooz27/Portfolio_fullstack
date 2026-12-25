# Indicaciones para AGY: evitar que el deploy vuelva a borrar la base de datos

## Qué pasó (diagnóstico, ya comprobado)

- Cada deploy de Dokploy vuelve a clonar el repo dentro de
  `/etc/dokploy/compose/portfolio-completo-5yqeaj/code/`.
- El `docker-compose.yml` monta datos **dentro de ese árbol clonado**:
  `./backend/data:/app/data` y `./backend/media:/app/media`.
  Al recrear el árbol, Docker crea esas carpetas vacías y el backend arranca
  con una SQLite nueva (solo migraciones) y `media/` vacío.
- Eso vació `projects`, `blog` y `work` en los deploys de las 17:22 y 17:51 del 24 dic.
  La app nueva `about` y sus migraciones **no borran nada**: solo crean tablas y
  siembran los textos de “Sobre mí” (`bulk_create` / `create`, sin `delete` ni `flush`).
- No hay que tocar modelos, migraciones ni `entrypoint.sh` para arreglar esto.

## Cambio obligatorio en el repo: `docker-compose.yml`

Reemplazar los bind mounts de datos y media por **volúmenes con nombre**.
Dejar todo lo demás igual (env, `SQLITE_PATH=/app/data/db.sqlite3`, healthcheck,
`RAG_CV_DIR`, `depends_on`, CVs, nginx, etc.).

```yaml
services:
  redis:
    # sin cambios

  backend:
    # sin cambios en build/env_file/environment/depends_on/healthcheck
    volumes:
      - portfolio_data:/app/data
      - portfolio_media:/app/media
      - ./frontend/public/cv:/app/cv:ro

  frontend:
    # sin cambios

  gateway:
    # sin cambios
    volumes:
      - portfolio_media:/srv/media:ro
      - ./nginx/default.conf:/etc/nginx/conf.d/default.conf:ro

volumes:
  portfolio_data:
    name: portfolio_data
  portfolio_media:
    name: portfolio_media
```

Reglas:
- No dejar `./backend/data` ni `./backend/media` montados desde el repo.
- No agregar `seed`, `flush`, `loaddata` ni borrados al entrypoint. Debe quedar:
  `collectstatic`, `migrate --noinput`, `sync_rag`, `gunicorn`.

## Cambio obligatorio: commitear los CV nuevos

El repo trae todavía los CV viejos (decían “SQL y APIs REST” para Casa Makech).
Al desplegar, el frontend se reconstruye y `sync_rag` indexa otra vez esos PDFs,
y Lila vuelve a responder mal.

Copiar y commitear estos dos archivos (ya están generados y son de 1 página):

- `frontend/public/cv/reynaldo-manzanilla-cv-en.pdf` (55,435 bytes)
- `frontend/public/cv/reynaldo-manzanilla-cv-es.pdf` (58,258 bytes)

Origen en este servidor: `/home/wooz/portfolio-capturas/cv/`
(no cambiar su contenido ni nombres).

## Estado de los volúmenes (ya preparados en el servidor)

Los volúmenes `portfolio_data` y `portfolio_media` ya existen en este host y
están precargados con los datos vivos (6 proyectos, 3 posts, 4 trabajos,
About, media y RAG), copiados a las 18:26 del 24 dic. Al desplegar con el compose
nuevo, el backend y gateway los toman sin perder nada.

Si se hacen cambios en la BD **después** de esa copia y antes del deploy, hay
que pedirle a Hermes que refresque los volúmenes antes de desplegar.

## Verificación después del deploy

```bash
# 1) Los montes deben ser volúmenes, no bind mounts del árbol clonado
docker inspect portfolio-completo-5yqeaj-backend-1 --format '{{json .Mounts}}'
docker inspect portfolio-completo-5yqeaj-gateway-1 --format '{{json .Mounts}}'

# 2) Datos intactos
docker exec portfolio-completo-5yqeaj-backend-1 python manage.py shell -c \
"from projects.models import Project; from blog.models import Post; from work.models import Work; from about.models import AboutParagraph; print(Project.objects.count(), Post.objects.count(), Work.objects.count(), AboutParagraph.objects.count())"
# esperado: 6 3 4 3

# 3) API y media
curl -sS -A 'Mozilla/5.0' https://portfolio.casatos.online/api/projects/ | head -c 200
# 6 proyectos; todos los /media/... de las páginas de detalle deben dar 200
docker exec portfolio-completo-5yqeaj-backend-1 python manage.py sync_rag
# esperado: 26 chunks (3 blogs, 2 documentos de CV)

# 4) CV nuevos y respuestas de Lila
curl -sSI -A 'Mozilla/5.0' https://portfolio.casatos.online/cv/reynaldo-manzanilla-cv-en.pdf | grep -i content-length
# debe decir 55435 (ES: 58258)

# 5) Prueba real: volver a desplegar y repetir los conteos; deben seguir 6/3/4.
```

## Si el deploy se hace sin este cambio

Sigue borrando todo. Respaldo vigente:
`/home/wooz/portfolio-capturas/respaldo-portafolio-v2/` (db.sqlite3 + media + CVs).
Restaurar y luego `migrate`, `sync_rag`, reiniciar gateway.
