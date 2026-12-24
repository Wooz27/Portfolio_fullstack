from django.contrib import admin
from django.utils.translation import gettext_lazy as _

from .models import AppAdsEntry


@admin.register(AppAdsEntry)
class AppAdsEntryAdmin(admin.ModelAdmin):
    list_display = ("label", "project", "iab_line", "active", "updated_at")
    list_filter = ("active", "relationship", "ad_system_domain")
    search_fields = ("label", "publisher_id", "ad_system_domain", "notes")
    autocomplete_fields = ()

    @admin.display(description=_("app-ads.txt line"))
    def iab_line(self, obj: AppAdsEntry) -> str:
        return obj.to_iab_line()
