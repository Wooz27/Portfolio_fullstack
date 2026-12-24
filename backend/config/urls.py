from django.conf import settings
from django.conf.urls.static import static
from django.contrib import admin
from django.urls import include, path

from adstxt.views import app_ads_txt_view

urlpatterns = [
    path("admin/", admin.site.urls),
    path("app-ads.txt", app_ads_txt_view, name="root-app-ads-txt"),
    path("api/", include("projects.urls")),
    path("api/", include("blog.urls")),
    path("api/", include("work.urls")),
    path("api/", include("assistant.urls")),
    path("api/", include("adstxt.urls")),
] + static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
