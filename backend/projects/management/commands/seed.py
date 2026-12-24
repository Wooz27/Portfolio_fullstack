import random
from datetime import date, timedelta
from io import BytesIO
from pathlib import Path

from django.core.files.base import ContentFile
from django.core.management.base import BaseCommand
from django.utils import timezone
from PIL import Image as PILImage
from PIL import ImageDraw, ImageFont

from blog.models import CodeFragment, Image as BlogImage, Post
from projects.models import Image as ProjectImage, Project
from tags.models import Stack, Tag
from work.models import Work


PROJECTS = [
    {
        "title": "Panel de Facturación Nova",
        "slug": "panel-de-facturacion-nova",
        "summary": "Plataforma interna para emitir, conciliar y exportar facturas electrónicas.",
        "content": "Plataforma interna para emitir, reconciliar y exportar facturas electrónicas. Reemplaza el proceso manual en hojas de cálculo con validación fiscal automática, seguimiento de pagos y reportes contables listos para contador.",
        "date": date(2026, 11, 18),
        "type": Project.Type.CLIENT,
        "demo_url": "https://facturacion-nova.example.com",
        "repo_url": "",
        "tags": ["Django", "PostgreSQL", "React", "Facturación"],
        "stack": ["Django", "PostgreSQL", "React", "Docker"],
        "images": 2,
    },
    {
        "title": "Ruta Verde",
        "slug": "ruta-verde",
        "summary": "Sitio y app de pedidos para una cooperativa de productores locales.",
        "content": "Sitio y app de pedidos para una cooperativa de productores locales. Catálogo por temporada, carrito, notificaciones por WhatsApp y panel de reparto con optimización básica de entregas por zona.",
        "date": date(2026, 9, 6),
        "type": Project.Type.CLIENT,
        "demo_url": "https://rutaverde.example.com",
        "repo_url": "",
        "tags": ["Astro", "Tailwind", "Django", "E-commerce"],
        "stack": ["Astro", "Tailwind", "Django", "PostgreSQL"],
        "images": 2,
    },
    {
        "title": "Atlas de Datos Abiertos",
        "slug": "atlas-de-datos-abiertos",
        "summary": "Explorador público de datasets municipales con búsqueda y visualizaciones geográficas.",
        "content": "Explorador público de datasets municipales con búsqueda, filtros y visualizaciones geográficas. Incluye tubería de ingesta programada y catálogo de metadatos con licencias.",
        "date": date(2026, 7, 22),
        "type": Project.Type.OPEN_SOURCE,
        "demo_url": "https://atlas-datos.example.org",
        "repo_url": "https://github.com/rey/atlas-datos-abiertos",
        "tags": ["Python", "GeoDjango", "Open Data", "Mapas"],
        "stack": ["Django", "GeoDjango", "PostgreSQL", "Python"],
        "images": 3,
    },
    {
        "title": "orm-playground",
        "slug": "orm-playground",
        "summary": "Librería para inspeccionar consultas ORM de Django en desarrollo.",
        "content": "Librería para inspeccionar consultas ORM de Django en tiempo de desarrollo: captura SQL, explica planes y muestra el costo de cada queryset en una vista compacta.",
        "date": date(2026, 5, 10),
        "type": Project.Type.OPEN_SOURCE,
        "demo_url": "",
        "repo_url": "https://github.com/rey/orm-playground",
        "tags": ["Django", "Python", "ORM", "Debug"],
        "stack": ["Python", "Django", "SQLite"],
        "images": 1,
    },
    {
        "title": "Karaoke Local",
        "slug": "karaoke-local",
        "summary": "Aplicación de escritorio para reproducir pistas y sincronizar letras locales.",
        "content": "Aplicación de escritorio para reproducir pistas y sincronizar letras desde archivos locales. Sin conexión, atajos de teclado y soporte para listas de sesión.",
        "date": date(2026, 3, 2),
        "type": Project.Type.OPEN_SOURCE,
        "demo_url": "",
        "repo_url": "https://github.com/rey/karaoke-local",
        "tags": ["Python", "Escritorio", "FFmpeg"],
        "stack": ["Python", "Qt", "FFmpeg"],
        "images": 1,
    },
    {
        "title": "Command Palette Toolkit",
        "slug": "command-palette-toolkit",
        "summary": "Herramienta que indexa acciones de un proyecto y las expone en una paleta de comandos.",
        "content": "Herramienta propia que indexa acciones de un proyecto y las expone en una paleta de comandos extensible. Plugins por carpeta, historial y búsqueda difusa.",
        "date": date(2026, 1, 14),
        "type": Project.Type.HERRAMIENTA,
        "demo_url": "",
        "repo_url": "https://github.com/rey/palette-toolkit",
        "tags": ["TypeScript", "CLI", "Productividad"],
        "stack": ["TypeScript", "Node.js", "CLI"],
        "images": 2,
    },
    {
        "title": "Cotizador Express",
        "slug": "cotizador-express",
        "summary": "Generador de cotizaciones para estudio de diseño con exportación a PDF.",
        "content": "Generador de cotizaciones para estudio de diseño: plantillas por servicio, versiones con y sin impuestos y exportación directa a PDF con plantilla corporativa.",
        "date": date(2025, 11, 28),
        "type": Project.Type.HERRAMIENTA,
        "demo_url": "",
        "repo_url": "",
        "tags": ["Django", "PDF", "Diseño"],
        "stack": ["Django", "Python", "PDF"],
        "images": 1,
    },
    {
        "title": "Marea Analytics",
        "slug": "marea-analytics",
        "summary": "Dashboard de métricas de producto con cohorts, embudos y alertas.",
        "content": "Dashboard de métricas de producto con cohorts simples, embudos y alertas por umbral. Pensado para equipos pequeños que no quieren montar un stack de analítica completo.",
        "date": date(2025, 9, 19),
        "type": Project.Type.CLIENT,
        "demo_url": "https://marea.example.com",
        "repo_url": "",
        "tags": ["React", "Django", "Analytics", "PostgreSQL"],
        "stack": ["React", "Django", "PostgreSQL", "Docker"],
        "images": 2,
    },
]

POSTS = [
    {
        "title": "Tags globales entre apps de Django",
        "slug": "tags-globales-entre-apps-de-django",
        "summary": "Cómo compartir un modelo Tag entre proyectos y blog sin acoplar las apps ni duplicar datos.",
        "content": """Separar cada dominio en su propia app de Django es sano, pero los tags son un concepto transversal: tanto un proyecto como una entrada de blog los necesitan.

La clave es poner `Tag` y `Stack` en una app compartida (`tags`) y referenciarlos desde las demás apps con referencias por string:

```python
tags = models.ManyToManyField("tags.Tag", blank=True, related_name="posts")
```

Así ninguna app de dominio importa a otra y evitas dependencias circulares. El `related_name` distinto en cada modelo te permite navegar `tag.projects` y `tag.posts` sin colisiones.

Un detalle fácil de pasar por alto: si haces `from tags import models as tags` y luego asignas un campo llamado `tags` dentro de la clase, el nombre local tapa al módulo importado. Las referencias por string evitan ese problema por completo.""",
        "tags": ["Django", "Python", "Arquitectura"],
        "stack": ["Django", "Python", "SQLite"],
        "images": 1,
        "code": [
            {
                "title": "Modelo con referencias entre apps",
                "code": """from django.db import models


class Post(models.Model):
    title = models.CharField(max_length=200)
    tags = models.ManyToManyField("tags.Tag", blank=True, related_name="posts")
    stack = models.ManyToManyField("tags.Stack", blank=True, related_name="posts")""",
            }
        ],
    },
    {
        "title": "Uniendo Astro Sphere con una API de Django",
        "slug": "uniendo-astro-sphere-con-django",
        "summary": "Cómo pasar de contenido estático en Markdown a un frontend que consume tu API de portfolio.",
        "content": """Astro Sphere viene cableado para leer colecciones de Markdown locales. Para conectarle una API de Django puedes mantener el mismo contrato: lista de proyectos y posts por un lado, detalle por slug por otro.

Lo que el frontend necesita de cada entrada es lo básico: título, resumen, fecha, tags, slug y contenido. Para proyectos además conviene exponer la URL de demo y de repositorio.

En desarrollo, el frontend corre en otro puerto, así que recuerda configurar CORS en Django para permitir el origen de Astro. En producción lo más cómodo es servir el build estático detrás del mismo dominio o configurar el proxy adecuado.""",
        "tags": ["Astro", "Django", "Tailwind"],
        "stack": ["Astro", "Tailwind", "Django"],
        "images": 2,
        "code": [],
    },
    {
        "title": "Datos falsos y portadas generadas con Pillow",
        "slug": "datos-falsos-y-portadas-con-pillow",
        "summary": "Una seed de pruebas que crea proyectos, posts e imágenes reales sin depender de descargas externas.",
        "content": """Para probar una interfaz necesitas datos con volumen suficiente y algo que se vea como contenido real. Generar las imágenes con Pillow evita depender de servicios externos y hace la seed reproducible.

El truco es combinar una paleta por proyecto con un degradado y un texto, guardando el PNG con `ContentFile` a través del `ImageField`. Así Django se encarga de la ruta en `media/` y las URLs funcionan igual que con imágenes subidas de verdad.

La seed debe ser idempotente: usa `update_or_create` para las entidades, vuelve a asignar las relaciones M2M y elimina los archivos viejos antes de regenerar las portadas.""",
        "tags": ["Python", "Testing", "Seed"],
        "stack": ["Python", "Django", "Pillow"],
        "images": 1,
        "code": [
            {
                "title": "Guardar una imagen generada en un ImageField",
                "code": """from io import BytesIO
from django.core.files.base import ContentFile
from PIL import Image as PILImage

buffer = BytesIO()
PILImage.new("RGB", (1200, 675), (24, 32, 48)).save(buffer, format="PNG")

image = Image(project=project)
image.file.save("portada.png", ContentFile(buffer.getvalue()), save=True)""",
            }
        ],
    },
    {
        "title": "CORS entre Astro y Django en local",
        "slug": "cors-entre-astro-y-django-en-local",
        "summary": "Por qué el navegador bloquea las peticiones entre localhost:4321 y localhost:8000 y cómo resolverlo.",
        "content": """Cuando el frontend corre en `localhost:4321` y la API en `localhost:8000`, para el navegador son dos orígenes distintos. Las peticiones `fetch` de solo lectura pueden pasar, pero en cuanto mandas cabeceras personalizadas o métodos que no son simples, el preflight OPTIONS necesita respuesta explícita.

Instala `django-cors-headers`, agrega el middleware y autoriza el origen del frontend en `CORS_ALLOWED_ORIGINS`. En desarrollo basta con el origen de Astro; en producción limita la lista a tu dominio real.

No confundas CORS con CSRF: CORS controla qué orígenes pueden leer la respuesta del navegador; CSRF protege las escrituras con cookie de sesión. Para una API de solo lectura con DRF no necesitas relajarlo.""",
        "tags": ["Django", "Astro", "CORS"],
        "stack": ["Django", "Astro"],
        "images": 1,
        "code": [
            {
                "title": "Configuración mínima de CORS",
                "code": """INSTALLED_APPS += ["corsheaders"]

MIDDLEWARE.insert(0, "corsheaders.middleware.CorsMiddleware")

CORS_ALLOWED_ORIGINS = [
    "http://localhost:4321",
]""",
            }
        ],
    },
    {
        "title": "Buscador instantáneo con Fuse.js en Astro",
        "slug": "buscador-instantaneo-con-fuse-en-astro",
        "summary": "Cómo filtrar proyectos y posts en el cliente con búsqueda difusa y filtros por tag.",
        "content": """Astro Sphere ya incorpora un buscador en cliente basado en Fuse.js. Indexa título, resumen, tags y slug, y filtra con un umbral de coincidencia suave para que una búsqueda con errores tipográficos siga encontrando resultados.

El componente mantiene el estado con SolidJS y recibe los datos desde Astro. Si más adelante los datos llegan desde una API, el cambio es mínimo: basta alimentar el mismo componente con el JSON del endpoint.

Los filtros por tag se pueden combinar con la búsqueda: primero se aplica el filtro seleccionado y luego la consulta difusa sobre el subconjunto resultante.""",
        "tags": ["Astro", "TypeScript", "Búsqueda"],
        "stack": ["Astro", "TypeScript", "SolidJS"],
        "images": 1,
        "code": [],
    },
]

WORKS = [
    {
        "company": "Proyectos freelance",
        "role": "Desarrollo full stack y automatización",
        "date_start": date(2024, 9, 1),
        "date_end": None,
        "content": """Trabajo en proyectos de software para negocios locales.

Para Gran Bosques desarrollé la aplicación completa de reservas de lotes, con interfaz en Flutter, backend en Python, APIs REST, disponibilidad en tiempo real y emisión de comprobantes.

Para Casa Makech implementé un sistema de reservas para restaurante con Python, SQL y APIs REST. Incluye validación por código QR y un panel de control de horarios.

Para Motel El Jardín automaticé los reportes de campañas con Python, n8n y SQL.""",
    },
    {
        "company": "UBSS (startup)",
        "role": "Desarrollo e integración de agentes de IA",
        "date_start": date(2025, 2, 1),
        "date_end": date(2026, 10, 31),
        "content": """Implementé agentes en Python con LangChain y LangGraph e integré flujos de n8n con los servicios internos del producto.

También me encargué del manejo de errores en las integraciones, probé los flujos antes de cada despliegue y documenté su operación y mantenimiento.""",
    },
    {
        "company": "Teteocan Technologies (startup)",
        "role": "Automatización con agentes de IA (remoto)",
        "date_start": date(2024, 8, 1),
        "date_end": date(2025, 1, 31),
        "content": """Usé agentes de IA con LangChain y n8n para automatizar tareas operativas.

También integré APIs con Python para extraer datos y programé la generación de reportes en n8n.""",
    },
    {
        "company": "Hands Technology (startup)",
        "role": "Automatización web y extracción de datos",
        "date_start": date(2020, 1, 1),
        "date_end": date(2022, 12, 31),
        "content": """Desarrollé scripts en Python y Selenium para consultar catálogos web de forma periódica y registrar precios y disponibilidad de productos.""",
    },
]

PALETTES = [
    ((24, 32, 48), (56, 104, 132), (236, 222, 168)),
    ((34, 46, 34), (104, 140, 84), (240, 232, 200)),
    ((48, 28, 34), (148, 72, 76), (245, 214, 190)),
    ((28, 36, 52), (84, 96, 152), (220, 226, 244)),
    ((52, 40, 24), (160, 118, 62), (248, 234, 204)),
    ((26, 42, 44), (62, 128, 122), (222, 240, 230)),
]

WIDTH, HEIGHT = 1200, 675


def load_font(size, bold=False):
    candidates = [
        "/usr/share/fonts/noto/NotoSans-Bold.ttf" if bold else "/usr/share/fonts/noto/NotoSans-Regular.ttf",
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf" if bold else "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
        "/usr/share/fonts/liberation/LiberationSans-Bold.ttf" if bold else "/usr/share/fonts/liberation/LiberationSans-Regular.ttf",
    ]
    for path in candidates:
        if Path(path).exists():
            return ImageFont.truetype(path, size)
    return ImageFont.load_default(size=size)


def make_placeholder(title, index, variant, subtitle="Diseño de muestra", width=WIDTH, height=HEIGHT):
    rng = random.Random(f"{title}-{variant}")
    top, bottom, accent = PALETTES[index % len(PALETTES)]
    img = PILImage.new("RGB", (width, height), top)
    draw = ImageDraw.Draw(img, "RGBA")

    for y in range(height):
        t = y / height
        color = tuple(int(top[i] + (bottom[i] - top[i]) * t) for i in range(3))
        draw.line([(0, y), (width, y)], fill=color)

    for _ in range(rng.randint(8, 14)):
        radius = rng.randint(60, 260)
        cx = rng.randint(0, width)
        cy = rng.randint(0, height)
        alpha = rng.randint(18, 46)
        draw.ellipse(
            [cx - radius, cy - radius, cx + radius, cy + radius],
            fill=(*accent, alpha),
        )

    font_title = load_font(64 if len(title) > 28 else 72, bold=True)
    font_sub = load_font(28)

    bbox = draw.textbbox((0, 0), title, font=font_title)
    tw = bbox[2] - bbox[0]
    if tw > width - 80:
        font_title = load_font(44, bold=True)
        bbox = draw.textbbox((0, 0), title, font=font_title)
        tw = bbox[2] - bbox[0]
    draw.text(((width - tw) / 2, height / 2 - 65), title, font=font_title, fill=accent)

    label = f"{subtitle} · {variant + 1}"
    bbox = draw.textbbox((0, 0), label, font=font_sub)
    sw = bbox[2] - bbox[0]
    draw.text(((width - sw) / 2, height / 2 + 35), label, font=font_sub, fill=(*accent, 170))

    buffer = BytesIO()
    img.save(buffer, format="PNG", optimize=True)
    return buffer.getvalue()


def set_relations(instance, field_name, model, names):
    items = []
    for name in names:
        item, _ = model.objects.get_or_create(name=name)
        items.append(item)
    getattr(instance, field_name).set(items)


class Command(BaseCommand):
    help = "Crea proyectos, posts, trabajos, tags, stack e imágenes de prueba para el portfolio."

    def handle(self, *args, **options):
        created_projects = 0
        created_posts = 0
        created_works = 0
        created_images = 0

        for index, data in enumerate(PROJECTS):
            project, created = Project.objects.update_or_create(
                slug=data["slug"],
                defaults={
                    "title": data["title"],
                    "summary": data["summary"],
                    "content": data["content"],
                    "date": data["date"],
                    "type": data["type"],
                    "demo_url": data["demo_url"] or None,
                    "repo_url": data["repo_url"] or None,
                    "draft": False,
                },
            )
            if created:
                created_projects += 1

            set_relations(project, "tags", Tag, data["tags"])
            set_relations(project, "stack", Stack, data["stack"])

            for old in project.images.all():
                old.file.delete(save=False)
            project.images.all().delete()
            for variant in range(data["images"]):
                content = make_placeholder(project.title, index, variant)
                image = ProjectImage(project=project)
                filename = f"{project.id}-{variant + 1}.png"
                image.file.save(filename, ContentFile(content), save=True)
                created_images += 1

        for index, data in enumerate(POSTS):
            post, created = Post.objects.update_or_create(
                slug=data["slug"],
                defaults={
                    "title": data["title"],
                    "summary": data["summary"],
                    "content": data["content"],
                    "draft": False,
                },
            )
            if created:
                created_posts += 1

            Post.objects.filter(pk=post.pk).update(
                created_at=timezone.now() - timedelta(days=index * 6)
            )

            set_relations(post, "tags", Tag, data["tags"])
            set_relations(post, "stack", Stack, data["stack"])

            for old in post.images.all():
                old.file.delete(save=False)
            post.images.all().delete()
            for variant in range(data["images"]):
                content = make_placeholder(
                    post.title,
                    index + len(PROJECTS),
                    variant,
                    subtitle="Artículo de muestra",
                )
                image = BlogImage(post=post)
                filename = f"{post.id}-{variant + 1}.png"
                image.file.save(filename, ContentFile(content), save=True)
                created_images += 1

            post.code_fragments.all().delete()
            for fragment in data["code"]:
                CodeFragment.objects.create(
                    post=post,
                    title=fragment["title"],
                    code=fragment["code"],
                )

        for data in WORKS:
            _, created = Work.objects.update_or_create(
                company=data["company"],
                role=data["role"],
                defaults={
                    "date_start": data["date_start"],
                    "date_end": data["date_end"],
                    "content": data["content"],
                },
            )
            if created:
                created_works += 1

        self.stdout.write(
            self.style.SUCCESS(
                f"Seed listo: {created_projects} proyectos nuevos, {created_posts} posts nuevos, "
                f"{created_works} trabajos nuevos, {created_images} imágenes. "
                f"Totales: {Project.objects.count()} proyectos, {Post.objects.count()} posts, "
                f"{Work.objects.count()} trabajos, {Tag.objects.count()} tags, "
                f"{Stack.objects.count()} stacks."
            )
        )
