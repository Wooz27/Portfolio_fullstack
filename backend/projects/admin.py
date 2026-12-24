from django.contrib import admin
from .models import Project, Image


class ImageInline(admin.TabularInline):
    model = Image
    extra = 1


@admin.register(Project)
class ProjectAdmin(admin.ModelAdmin):
    list_display = ("title", "type", "date", "draft")
    list_filter = ("type", "draft", "tags")
    search_fields = ("title", "title_en", "summary", "summary_en", "content")
    prepopulated_fields = {"slug": ("title",)}
    filter_horizontal = ["tags", "stack"]
    inlines = [ImageInline]
