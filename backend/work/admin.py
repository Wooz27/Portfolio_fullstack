from django.contrib import admin
from django.utils.translation import gettext_lazy as _

from .models import Work


@admin.register(Work)
class WorkAdmin(admin.ModelAdmin):
    list_display = ("company", "role", "date_start", "date_end")
    search_fields = ("company", "role", "role_en", "content")
    ordering = ("-date_start",)
    fieldsets = (
        (
            _("Spanish content"),
            {"fields": ("company", "role", "date_start", "date_end", "content")},
        ),
        (
            _("English content (optional)"),
            {
                "classes": ("collapse",),
                "fields": ("role_en", "content_en"),
            },
        ),
    )
