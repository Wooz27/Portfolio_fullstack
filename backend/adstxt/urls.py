from django.urls import path

from .views import app_ads_txt_view

urlpatterns = [
    path("app-ads.txt", app_ads_txt_view, name="app-ads-txt"),
]
