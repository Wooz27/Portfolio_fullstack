from rest_framework.viewsets import ReadOnlyModelViewSet
from .models import Post
from .serializers import PostDetailSerializer, PostListSerializer


class BlogView(ReadOnlyModelViewSet):
    lookup_field = "slug"

    def get_queryset(self):
        queryset = (
            Post.objects.filter(draft=False)
            .prefetch_related("tags", "stack", "images", "code_fragments")
            .order_by("-created_at")
        )
        tag = self.request.query_params.get("tag")
        stack = self.request.query_params.get("stack")
        if tag:
            queryset = queryset.filter(tags__name=tag)
        if stack:
            queryset = queryset.filter(stack__name=stack)
        return queryset

    def get_serializer_class(self):
        if self.action == "list":
            return PostListSerializer
        return PostDetailSerializer
