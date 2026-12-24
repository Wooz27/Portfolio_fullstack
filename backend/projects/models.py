from django.db import models
from django.utils import timezone
from tags.models import Tag, Stack


class Project(models.Model):
    class Type(models.TextChoices):
        CLIENT = "Client", "Cliente"
        OPEN_SOURCE = "Open Source", "Código Abierto"
        HERRAMIENTA = "Herramienta", "Herramientas Propias"

    title = models.CharField(max_length=200)
    slug = models.SlugField(max_length=200, unique=True)
    summary = models.CharField(max_length=500, blank=True)
    content = models.TextField(blank=True)
    title_en = models.CharField("title (EN)", max_length=200, blank=True)
    summary_en = models.CharField("summary (EN)", max_length=500, blank=True)
    content_en = models.TextField("content (EN)", blank=True)
    date = models.DateField(default=timezone.localdate)
    type = models.CharField(max_length=100, choices=Type.choices)
    tags = models.ManyToManyField(Tag, blank=True, related_name="projects")
    stack = models.ManyToManyField(Stack, blank=True, related_name="projects")
    demo_url = models.URLField(blank=True, null=True)
    repo_url = models.URLField(blank=True, null=True)
    draft = models.BooleanField(default=False)

    def __str__(self):
        return self.title


def image_path(instance, filename):
    return f"projects/{instance.project_id}/{filename}"


class Image(models.Model):
    project = models.ForeignKey(Project, on_delete=models.CASCADE, related_name="images")
    file = models.ImageField(upload_to=image_path)

    def __str__(self):
        return self.file.name
