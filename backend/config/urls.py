from django.conf import settings
from django.conf.urls.static import static
from django.contrib import admin
from django.urls import include, path
from django.utils.translation import gettext_lazy as _

from adstxt.views import app_ads_txt_view

admin.site.site_header = _("AI Solutions Admin")
admin.site.site_title = _("AI Solutions Admin")
admin.site.index_title = _("Portfolio Administration")

urlpatterns = [
    path("admin/i18n/", include("django.conf.urls.i18n")),
    path("admin/", admin.site.urls),
    path("app-ads.txt", app_ads_txt_view, name="root-app-ads-txt"),
    path("api/", include("projects.urls")),
    path("api/", include("blog.urls")),
    path("api/", include("work.urls")),
    path("api/", include("about.urls")),
    path("api/", include("assistant.urls")),
    path("api/", include("adstxt.urls")),
] + static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
