from rest_framework.routers import DefaultRouter
from .views import BlogView

router = DefaultRouter()
router.register("posts", BlogView, basename="posts")
urlpatterns = router.urls