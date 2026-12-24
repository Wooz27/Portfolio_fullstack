from django.urls import path

from .views import AboutOverviewView

urlpatterns = [
    path("about/", AboutOverviewView.as_view(), name="about-overview"),
]
