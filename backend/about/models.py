from django.db import models
from django.utils.translation import gettext_lazy as _


class AboutParagraph(models.Model):
    content = models.TextField(_("Paragraph (ES)"))
    content_en = models.TextField(_("Paragraph (EN)"), blank=True)
    order = models.PositiveIntegerField(_("Order"), default=0)
    active = models.BooleanField(_("Active"), default=True)
    updated_at = models.DateTimeField(_("Updated at"), auto_now=True)

    class Meta:
        ordering = ("order", "id")
        verbose_name = _("About me paragraph")
        verbose_name_plural = _("About me")

    def __str__(self):
        snippet = self.content.strip().splitlines()[0] if self.content.strip() else ""
        return (snippet[:65] + "...") if len(snippet) > 65 else snippet


class Education(models.Model):
    title = models.CharField(_("Degree / program (ES)"), max_length=200)
    title_en = models.CharField(_("Degree / program (EN)"), max_length=200, blank=True)
    institution = models.CharField(_("Institution"), max_length=200, blank=True)
    period = models.CharField(_("Period / status (ES)"), max_length=150, blank=True)
    period_en = models.CharField(_("Period / status (EN)"), max_length=150, blank=True)
    description = models.TextField(_("Additional details (ES)"), blank=True)
    description_en = models.TextField(_("Additional details (EN)"), blank=True)
    order = models.PositiveIntegerField(_("Order"), default=0)
    active = models.BooleanField(_("Active"), default=True)
    updated_at = models.DateTimeField(_("Updated at"), auto_now=True)

    class Meta:
        ordering = ("order", "id")
        verbose_name = _("Education entry")
        verbose_name_plural = _("Education")

    def __str__(self):
        return f"{self.title} ({self.institution})" if self.institution else self.title


class Infrastructure(models.Model):
    title = models.CharField(_("Title (ES)"), max_length=200, blank=True)
    title_en = models.CharField(_("Title (EN)"), max_length=200, blank=True)
    description = models.TextField(_("Description (ES)"))
    description_en = models.TextField(_("Description (EN)"), blank=True)
    order = models.PositiveIntegerField(_("Order"), default=0)
    active = models.BooleanField(_("Active"), default=True)
    updated_at = models.DateTimeField(_("Updated at"), auto_now=True)

    class Meta:
        ordering = ("order", "id")
        verbose_name = _("Infrastructure entry")
        verbose_name_plural = _("Self-hosted infrastructure")

    def __str__(self):
        if self.title:
            return self.title
        snippet = self.description.strip().splitlines()[0] if self.description.strip() else ""
        return (snippet[:65] + "...") if len(snippet) > 65 else snippet


class SpokenLanguage(models.Model):
    name = models.CharField(_("Language (ES)"), max_length=100)
    name_en = models.CharField(_("Language (EN)"), max_length=100, blank=True)
    level = models.CharField(_("Level (ES)"), max_length=200)
    level_en = models.CharField(_("Level (EN)"), max_length=200, blank=True)
    order = models.PositiveIntegerField(_("Order"), default=0)
    active = models.BooleanField(_("Active"), default=True)
    updated_at = models.DateTimeField(_("Updated at"), auto_now=True)

    class Meta:
        ordering = ("order", "id")
        verbose_name = _("Spoken language")
        verbose_name_plural = _("Languages")

    def __str__(self):
        return f"{self.name}: {self.level}"
