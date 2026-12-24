from rest_framework.viewsets import ReadOnlyModelViewSet
from .models import Project
from .serializers import ProjectDetailSerializer, ProjectListSerializer


class ProjectViewSet(ReadOnlyModelViewSet):
    lookup_field = "slug"

    def get_queryset(self):
        queryset = (
            Project.objects.filter(draft=False)
            .prefetch_related("tags", "stack", "images")
            .order_by("-date")
        )
        project_type = self.request.query_params.get("type")
        tag = self.request.query_params.get("tag")
        stack = self.request.query_params.get("stack")
        if project_type:
            queryset = queryset.filter(type=project_type)
        if tag:
            queryset = queryset.filter(tags__name=tag)
        if stack:
            queryset = queryset.filter(stack__name=stack)
        return queryset

    def get_serializer_class(self):
        if self.action == "list":
            return ProjectListSerializer
        return ProjectDetailSerializer
