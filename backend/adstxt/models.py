from django.core.exceptions import ValidationError
from django.db import models


class AppAdsEntry(models.Model):
    class Relationship(models.TextChoices):
        DIRECT = "DIRECT", "DIRECT"
        RESELLER = "RESELLER", "RESELLER"

    label = models.CharField(
        max_length=150,
        help_text="Nombre descriptivo (ej. AdMob - Himnario).",
    )
    project = models.ForeignKey(
        "projects.Project",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="app_ads_entries",
        help_text="Proyecto/app asociada (opcional, solo referencia interna).",
    )
    ad_system_domain = models.CharField(
        max_length=200,
        default="google.com",
        help_text="Dominio de la red de anuncios (ej. google.com).",
    )
    publisher_id = models.CharField(
        max_length=200,
        help_text="ID de editor (ej. pub-1056480748426790).",
    )
    relationship = models.CharField(
        max_length=20,
        choices=Relationship.choices,
        default=Relationship.DIRECT,
    )
    certification_id = models.CharField(
        max_length=100,
        blank=True,
        default="f08c47fec0942fa0",
        help_text="TAG Certification Authority ID (opcional; en Google AdMob es f08c47fec0942fa0).",
    )
    active = models.BooleanField(default=True)
    notes = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ("ad_system_domain", "publisher_id", "id")
        verbose_name = "Entrada app-ads.txt"
        verbose_name_plural = "Entradas app-ads.txt"

    def clean(self):
        self.ad_system_domain = self.ad_system_domain.strip().lower()
        self.publisher_id = self.publisher_id.strip()
        self.certification_id = self.certification_id.strip()

        for field_name in ("ad_system_domain", "publisher_id", "certification_id"):
            val = getattr(self, field_name)
            if any(ch in val for ch in (",", "\n", "\r", " ")):
                raise ValidationError(
                    {field_name: "No debe contener comas, espacios ni saltos de línea."}
                )

    def to_iab_line(self) -> str:
        parts = [
            self.ad_system_domain.strip().lower(),
            self.publisher_id.strip(),
            self.relationship.strip().upper(),
        ]
        cert = self.certification_id.strip()
        if cert:
            parts.append(cert)
        return ", ".join(parts)

    def __str__(self):
        return f"{self.label} ({self.to_iab_line()})"
