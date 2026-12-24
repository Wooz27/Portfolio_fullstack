from django.contrib import admin
from django.utils.translation import gettext_lazy as _

from .models import Post, Image, CodeFragment


class ImageInline(admin.TabularInline):
    model = Image
    extra = 0


class CodeFragmentInline(admin.StackedInline):
    model = CodeFragment
    extra = 0


@admin.register(Post)
class PostAdmin(admin.ModelAdmin):
    list_display = ("title", "draft", "created_at", "updated_at")
    list_filter = ("draft", "created_at", "tags")
    search_fields = ("title", "title_en", "summary", "summary_en")
    prepopulated_fields = {"slug": ("title",)}
    filter_horizontal = ["tags", "stack"]
    inlines = [ImageInline, CodeFragmentInline]
    fieldsets = (
        (
            _("Spanish content"),
            {"fields": ("title", "slug", "summary", "content")},
        ),
        (
            _("English content (optional)"),
            {
                "classes": ("collapse",),
                "fields": ("title_en", "summary_en", "content_en"),
            },
        ),
        (
            _("Classification & publishing"),
            {"fields": ("tags", "stack", "draft")},
        ),
    )
