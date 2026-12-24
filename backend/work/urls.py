from rest_framework.routers import DefaultRouter
from .views import WorkViewSet

router = DefaultRouter()
router.register("work", WorkViewSet, basename="work")

urlpatterns = router.urls
