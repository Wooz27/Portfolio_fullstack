from django.db import models
from django.utils.translation import gettext_lazy as _


class Work(models.Model):
    company = models.CharField(_("Company"), max_length=200)
    role = models.CharField(_("Role (ES)"), max_length=200)
    date_start = models.DateField(_("Start date"))
    date_end = models.DateField(_("End date"), blank=True, null=True)
    content = models.TextField(_("Description (ES)"), blank=True)
    role_en = models.CharField(_("Role (EN)"), max_length=200, blank=True)
    content_en = models.TextField(_("Description (EN)"), blank=True)

    class Meta:
        verbose_name = _("Work experience")
        verbose_name_plural = _("Work experience")
        ordering = ("-date_start",)

    def __str__(self):
        return f"{self.role} - {self.company}"
