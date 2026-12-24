from django.db import models


class KnowledgeDocument(models.Model):
    class Kind(models.TextChoices):
        CV = "cv", "CV"
        NOTE = "note", "Nota adicional"

    title = models.CharField(max_length=200)
    kind = models.CharField(max_length=20, choices=Kind.choices, default=Kind.CV)
    language = models.CharField(max_length=8, default="es", blank=True)
    file = models.FileField(upload_to="rag/docs/", blank=True, null=True)
    content = models.TextField(blank=True, help_text="Texto opcional si no subes archivo PDF/MD/TXT.")
    active = models.BooleanField(default=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ("-updated_at",)

    def __str__(self):
        return f"{self.title} ({self.get_kind_display()})"
