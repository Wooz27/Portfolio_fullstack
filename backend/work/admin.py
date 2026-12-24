from django.contrib import admin
from .models import Work


@admin.register(Work)
class WorkAdmin(admin.ModelAdmin):
    list_display = ("company", "role", "date_start", "date_end")
    search_fields = ("company", "role", "role_en", "content")
