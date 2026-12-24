from rest_framework.viewsets import ReadOnlyModelViewSet
from .models import Work
from .serializers import WorkSerializer


class WorkViewSet(ReadOnlyModelViewSet):
    serializer_class = WorkSerializer
    queryset = Work.objects.order_by("-date_start")
