from django.contrib import admin
from django.utils.translation import gettext_lazy as _

from .models import Project, Image


class ImageInline(admin.TabularInline):
    model = Image
    extra = 0


@admin.register(Project)
class ProjectAdmin(admin.ModelAdmin):
    list_display = ("title", "type", "date", "draft")
    list_filter = ("type", "draft", "tags")
    search_fields = ("title", "title_en", "summary", "summary_en", "content")
    prepopulated_fields = {"slug": ("title",)}
    filter_horizontal = ["tags", "stack"]
    inlines = [ImageInline]
    fieldsets = (
        (
            _("Spanish content"),
            {"fields": ("title", "slug", "type", "date", "summary", "content")},
        ),
        (
            _("English content (optional)"),
            {
                "classes": ("collapse",),
                "fields": ("title_en", "summary_en", "content_en"),
            },
        ),
        (
            _("Links & classification"),
            {"fields": ("demo_url", "repo_url", "tags", "stack", "draft")},
        ),
    )
