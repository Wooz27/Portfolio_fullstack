from django.contrib import admin

from .models import Tag, Stack


@admin.register(Tag)
class TagAdmin(admin.ModelAdmin):
    search_fields = ("name",)
    ordering = ("name",)


@admin.register(Stack)
class StackAdmin(admin.ModelAdmin):
    search_fields = ("name",)
    ordering = ("name",)