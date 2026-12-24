from pathlib import Path

from django.core.exceptions import ValidationError
from django.db import models
from django.utils.translation import gettext_lazy as _

ALLOWED_EXTENSIONS = {".pdf", ".md", ".txt"}
MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024  # 10 MB


def validate_knowledge_file(value):
    if not value:
        return
    ext = Path(value.name).suffix.lower()
    if ext not in ALLOWED_EXTENSIONS:
        raise ValidationError(_("Only .pdf, .md, or .txt files are allowed."))
    if value.size > MAX_FILE_SIZE_BYTES:
        raise ValidationError(_("File exceeds the maximum allowed size (10 MB)."))


class KnowledgeDocument(models.Model):
    class Kind(models.TextChoices):
        CV = "cv", _("CV")
        NOTE = "note", _("Additional note")

    title = models.CharField(_("Title"), max_length=200)
    kind = models.CharField(_("Kind"), max_length=20, choices=Kind.choices, default=Kind.CV)
    language = models.CharField(_("Language"), max_length=8, default="es", blank=True)
    file = models.FileField(
        _("File"),
        upload_to="rag/docs/",
        blank=True,
        null=True,
        validators=[validate_knowledge_file],
    )
    content = models.TextField(
        _("Content"),
        blank=True,
        help_text=_("Optional text if you do not upload a PDF/MD/TXT file."),
    )
    active = models.BooleanField(_("Active"), default=True)
    updated_at = models.DateTimeField(_("Updated at"), auto_now=True)

    class Meta:
        ordering = ("-updated_at",)
        verbose_name = _("Knowledge document")
        verbose_name_plural = _("Knowledge documents")

    def __str__(self):
        return f"{self.title} ({self.get_kind_display()})"
