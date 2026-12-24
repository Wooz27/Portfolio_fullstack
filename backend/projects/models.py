from django.db import models
from django.utils import timezone
from django.utils.translation import gettext_lazy as _
from tags.models import Tag, Stack


class Project(models.Model):
    class Type(models.TextChoices):
        CLIENT = "Client", _("Client")
        OPEN_SOURCE = "Open Source", _("Open Source")
        HERRAMIENTA = "Herramienta", _("Own Tools")

    title = models.CharField(_("Title (ES)"), max_length=200)
    slug = models.SlugField(_("Slug"), max_length=200, unique=True)
    summary = models.CharField(_("Summary (ES)"), max_length=500, blank=True)
    content = models.TextField(_("Content (ES)"), blank=True)
    title_en = models.CharField(_("Title (EN)"), max_length=200, blank=True)
    summary_en = models.CharField(_("Summary (EN)"), max_length=500, blank=True)
    content_en = models.TextField(_("Content (EN)"), blank=True)
    date = models.DateField(_("Date"), default=timezone.localdate)
    type = models.CharField(_("Type"), max_length=100, choices=Type.choices)
    tags = models.ManyToManyField(
        Tag, blank=True, related_name="projects", verbose_name=_("Tags")
    )
    stack = models.ManyToManyField(
        Stack, blank=True, related_name="projects", verbose_name=_("Stack")
    )
    demo_url = models.URLField(_("Demo URL"), blank=True, null=True)
    repo_url = models.URLField(_("Repository URL"), blank=True, null=True)
    draft = models.BooleanField(_("Draft"), default=False)

    class Meta:
        verbose_name = _("Project")
        verbose_name_plural = _("Projects")
        ordering = ("-date",)

    def __str__(self):
        return self.title


def image_path(instance, filename):
    return f"projects/{instance.project_id}/{filename}"


class Image(models.Model):
    project = models.ForeignKey(
        Project,
        on_delete=models.CASCADE,
        related_name="images",
        verbose_name=_("Project"),
    )
    file = models.ImageField(_("Image file"), upload_to=image_path)

    class Meta:
        verbose_name = _("Image")
        verbose_name_plural = _("Images")

    def __str__(self):
        return self.file.name
