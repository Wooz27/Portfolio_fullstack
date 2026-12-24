from django.apps import AppConfig
from django.utils.translation import gettext_lazy as _


class AdstxtConfig(AppConfig):
    default_auto_field = "django.db.models.BigAutoField"
    name = "adstxt"
    verbose_name = _("App-ads.txt (AdMob / Play Store)")
