from django.core.exceptions import ValidationError
from django.db import models
from django.utils.translation import gettext_lazy as _


class AppAdsEntry(models.Model):
    class Relationship(models.TextChoices):
        DIRECT = "DIRECT", "DIRECT"
        RESELLER = "RESELLER", "RESELLER"

    label = models.CharField(
        _("Label"),
        max_length=150,
        help_text=_("Descriptive name (e.g. AdMob - Himnario)."),
    )
    project = models.ForeignKey(
        "projects.Project",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="app_ads_entries",
        verbose_name=_("Project"),
        help_text=_("Associated project/app (optional, internal reference only)."),
    )
    ad_system_domain = models.CharField(
        _("Ad system domain"),
        max_length=200,
        default="google.com",
        help_text=_("Ad network domain (e.g. google.com)."),
    )
    publisher_id = models.CharField(
        _("Publisher ID"),
        max_length=200,
        help_text=_("Publisher ID (e.g. pub-1056480748426790)."),
    )
    relationship = models.CharField(
        _("Relationship"),
        max_length=20,
        choices=Relationship.choices,
        default=Relationship.DIRECT,
    )
    certification_id = models.CharField(
        _("Certification ID"),
        max_length=100,
        blank=True,
        default="f08c47fec0942fa0",
        help_text=_("TAG Certification Authority ID (optional; Google AdMob uses f08c47fec0942fa0)."),
    )
    active = models.BooleanField(_("Active"), default=True)
    notes = models.TextField(_("Notes"), blank=True)
    created_at = models.DateTimeField(_("Created at"), auto_now_add=True)
    updated_at = models.DateTimeField(_("Updated at"), auto_now=True)

    class Meta:
        ordering = ("ad_system_domain", "publisher_id", "id")
        verbose_name = _("app-ads.txt entry")
        verbose_name_plural = _("app-ads.txt entries")

    def clean(self):
        self.ad_system_domain = self.ad_system_domain.strip().lower()
        self.publisher_id = self.publisher_id.strip()
        self.certification_id = self.certification_id.strip()

        for field_name in ("ad_system_domain", "publisher_id", "certification_id"):
            val = getattr(self, field_name)
            if any(ch in val for ch in (",", "\n", "\r", " ")):
                raise ValidationError(
                    {field_name: _("Must not contain commas, spaces, or line breaks.")}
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
