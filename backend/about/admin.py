from django.contrib import admin
from django.utils.translation import gettext_lazy as _

from .models import AboutParagraph, Education, Infrastructure, SpokenLanguage


@admin.register(AboutParagraph)
class AboutParagraphAdmin(admin.ModelAdmin):
    list_display = ("preview", "order", "active", "updated_at")
    list_editable = ("order", "active")
    list_filter = ("active",)
    search_fields = ("content", "content_en")
    fieldsets = (
        (_("Spanish content"), {"fields": ("content",)}),
        (
            _("English content (optional)"),
            {"classes": ("collapse",), "fields": ("content_en",)},
        ),
        (_("Display"), {"fields": ("order", "active")}),
    )

    @admin.display(description=_("Paragraph (ES)"))
    def preview(self, obj: AboutParagraph) -> str:
        return str(obj)


@admin.register(Education)
class EducationAdmin(admin.ModelAdmin):
    list_display = ("title", "institution", "period", "order", "active")
    list_editable = ("order", "active")
    list_filter = ("active",)
    search_fields = ("title", "title_en", "institution", "description", "description_en")
    fieldsets = (
        (
            _("Spanish content"),
            {"fields": ("title", "institution", "period", "description")},
        ),
        (
            _("English content (optional)"),
            {
                "classes": ("collapse",),
                "fields": ("title_en", "period_en", "description_en"),
            },
        ),
        (_("Display"), {"fields": ("order", "active")}),
    )


@admin.register(Infrastructure)
class InfrastructureAdmin(admin.ModelAdmin):
    list_display = ("preview", "order", "active", "updated_at")
    list_editable = ("order", "active")
    list_filter = ("active",)
    search_fields = ("title", "title_en", "description", "description_en")
    fieldsets = (
        (_("Spanish content"), {"fields": ("title", "description")}),
        (
            _("English content (optional)"),
            {"classes": ("collapse",), "fields": ("title_en", "description_en")},
        ),
        (_("Display"), {"fields": ("order", "active")}),
    )

    @admin.display(description=_("Infrastructure entry"))
    def preview(self, obj: Infrastructure) -> str:
        return str(obj)


@admin.register(SpokenLanguage)
class SpokenLanguageAdmin(admin.ModelAdmin):
    list_display = ("name", "level", "order", "active")
    list_editable = ("order", "active")
    list_filter = ("active",)
    search_fields = ("name", "name_en", "level", "level_en")
    fieldsets = (
        (_("Spanish content"), {"fields": ("name", "level")}),
        (
            _("English content (optional)"),
            {"classes": ("collapse",), "fields": ("name_en", "level_en")},
        ),
        (_("Display"), {"fields": ("order", "active")}),
    )
