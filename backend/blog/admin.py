from django.contrib import admin
from .models import Post, Image, CodeFragment


class ImageInline(admin.TabularInline):
    model = Image
    extra = 1


class CodeFragmentInline(admin.TabularInline):
    model = CodeFragment
    extra = 1


@admin.register(Post)
class PostAdmin(admin.ModelAdmin):
    list_display = ("title", "draft", "created_at")
    list_filter = ("draft", "created_at", "tags")
    search_fields = ("title", "title_en", "summary", "summary_en")
    prepopulated_fields = {"slug": ("title",)}
    filter_horizontal = ["tags", "stack"]
    inlines = [ImageInline, CodeFragmentInline]


admin.site.register(CodeFragment)
