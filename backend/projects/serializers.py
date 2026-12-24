from rest_framework import serializers
from .models import Project, Image


class ImageSerializer(serializers.ModelSerializer):
    class Meta:
        model = Image
        fields = ["id", "file"]


class ProjectListSerializer(serializers.ModelSerializer):
    tags = serializers.SlugRelatedField(many=True, read_only=True, slug_field="name")
    stack = serializers.SlugRelatedField(many=True, read_only=True, slug_field="name")
    type_label = serializers.CharField(source="get_type_display", read_only=True)

    class Meta:
        model = Project
        fields = [
            "id",
            "slug",
            "title",
            "summary",
            "date",
            "type",
            "type_label",
            "tags",
            "stack",
            "draft",
        ]


class ProjectDetailSerializer(serializers.ModelSerializer):
    tags = serializers.SlugRelatedField(many=True, read_only=True, slug_field="name")
    stack = serializers.SlugRelatedField(many=True, read_only=True, slug_field="name")
    images = ImageSerializer(many=True, read_only=True)
    type_label = serializers.CharField(source="get_type_display", read_only=True)
    demoUrl = serializers.CharField(source="demo_url", read_only=True)
    repoUrl = serializers.CharField(source="repo_url", read_only=True)

    class Meta:
        model = Project
        fields = [
            "id",
            "slug",
            "title",
            "summary",
            "content",
            "date",
            "type",
            "type_label",
            "demoUrl",
            "repoUrl",
            "tags",
            "stack",
            "images",
            "draft",
        ]
