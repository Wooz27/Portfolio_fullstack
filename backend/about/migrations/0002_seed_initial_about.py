from django.db import migrations


def seed_initial_about(apps, schema_editor):
    AboutParagraph = apps.get_model("about", "AboutParagraph")
    Education = apps.get_model("about", "Education")
    Infrastructure = apps.get_model("about", "Infrastructure")
    SpokenLanguage = apps.get_model("about", "SpokenLanguage")

    if not AboutParagraph.objects.exists():
        AboutParagraph.objects.bulk_create(
            [
                AboutParagraph(
                    order=1,
                    content=(
                        "Estudio Ingeniería en Datos e Inteligencia Artificial (9.º semestre) e "
                        "Ingeniería Informática con enfoque en ciberseguridad (3.er semestre), y "
                        "trabajo como freelance desde Tizimín, Yucatán."
                    ),
                    content_en=(
                        "I study Data and Artificial Intelligence Engineering (9th semester) and "
                        "Computer Science with a cybersecurity focus (3rd semester), and I work as "
                        "a freelance engineer from Tizimín, Yucatán."
                    ),
                ),
                AboutParagraph(
                    order=2,
                    content=(
                        "Primero hablo con el cliente para entender cómo trabaja y qué tareas hace "
                        "a mano. Así construí el sistema de reservas de lotes de Gran Bosques, las "
                        "reservas con QR de Casa Makech y los reportes automáticos del Motel El "
                        "Jardín Secreto, además de sitios y apps para otros negocios locales."
                    ),
                    content_en=(
                        "I start by talking with the client to see how they work and what they "
                        "still do by hand. That is how I built lot reservations for Gran Bosques, "
                        "QR bookings for Casa Makech, and automated reporting for Motel El Jardín "
                        "Secreto, along with websites and apps for other local businesses."
                    ),
                ),
                AboutParagraph(
                    order=3,
                    content=(
                        "Desarrollo con Python (Django y FastAPI), Flutter, React y Astro, y armo "
                        "automatizaciones con n8n, LangChain y LangGraph. También me encargo del "
                        "despliegue en mi servidor Ubuntu con Docker, Dokploy, Nginx con TLS, DNS, "
                        "respaldos y modelos locales con llama.cpp en dos GPU P100."
                    ),
                    content_en=(
                        "I build with Python (Django and FastAPI), Flutter, React, and Astro, plus "
                        "automation in n8n, LangChain, and LangGraph. I also handle deployment on "
                        "my Ubuntu server using Docker, Dokploy, Nginx with TLS, DNS, backups, and "
                        "local models with llama.cpp on two P100 GPUs."
                    ),
                ),
            ]
        )

    if not Infrastructure.objects.exists():
        Infrastructure.objects.create(
            order=1,
            title="",
            title_en="",
            description=(
                "Opero mi propia infraestructura: servicios en contenedores sobre Ubuntu Server "
                "con Docker y Dokploy, Nginx como reverse proxy con TLS, DNS y respaldos "
                "programados. También ejecuto modelos de código abierto con llama.cpp sobre dos "
                "GPU NVIDIA Tesla P100."
            ),
            description_en=(
                "I operate my own infrastructure: containerised services on Ubuntu Server with "
                "Docker and Dokploy, Nginx as a reverse proxy with TLS, DNS and scheduled backups. "
                "I also serve open-source models with llama.cpp on two NVIDIA Tesla P100 GPUs."
            ),
        )

    if not Education.objects.exists():
        Education.objects.bulk_create(
            [
                Education(
                    order=1,
                    title="Ingeniería en Datos e Inteligencia Artificial",
                    title_en="Data and Artificial Intelligence Engineering",
                    institution="Universidad IEU",
                    period="9.º semestre (2024 a 2027, previsto)",
                    period_en="9th semester (2024 to 2027, expected)",
                ),
                Education(
                    order=2,
                    title="Ingeniería Informática con enfoque en ciberseguridad",
                    title_en="Computer Science Engineering with a cybersecurity focus",
                    institution="",
                    period="3.er semestre",
                    period_en="3rd semester",
                ),
            ]
        )

    if not SpokenLanguage.objects.exists():
        SpokenLanguage.objects.bulk_create(
            [
                SpokenLanguage(
                    order=1,
                    name="Español",
                    name_en="Spanish",
                    level="Nativo",
                    level_en="Native",
                ),
                SpokenLanguage(
                    order=2,
                    name="Inglés",
                    name_en="English",
                    level="A2, en curso (lectura técnica fluida)",
                    level_en="A2, in progress (fluent technical reading)",
                ),
            ]
        )


def unseed_initial_about(apps, schema_editor):
    pass


class Migration(migrations.Migration):
    dependencies = [
        ("about", "0001_initial"),
    ]

    operations = [
        migrations.RunPython(seed_initial_about, unseed_initial_about),
    ]
