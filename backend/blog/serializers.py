from rest_framework import serializers
from .models import Post, Image, CodeFragment


class ImageSerializer(serializers.ModelSerializer):
    class Meta:
        model = Image
        fields = ("id", "file")


class CodeFragmentSerializer(serializers.ModelSerializer):
    class Meta:
        model = CodeFragment
        fields = ("id", "title", "code")


class PostListSerializer(serializers.ModelSerializer):
    tags = serializers.SlugRelatedField(many=True, read_only=True, slug_field="name")
    stack = serializers.SlugRelatedField(many=True, read_only=True, slug_field="name")
    date = serializers.DateTimeField(source="created_at", read_only=True)

    class Meta:
        model = Post
        fields = (
            "id",
            "slug",
            "title",
            "title_en",
            "summary",
            "summary_en",
            "date",
            "tags",
            "stack",
            "draft",
        )


class PostDetailSerializer(serializers.ModelSerializer):
    tags = serializers.SlugRelatedField(many=True, read_only=True, slug_field="name")
    stack = serializers.SlugRelatedField(many=True, read_only=True, slug_field="name")
    date = serializers.DateTimeField(source="created_at", read_only=True)
    images = ImageSerializer(many=True, read_only=True)
    code_fragments = CodeFragmentSerializer(many=True, read_only=True)

    class Meta:
        model = Post
        fields = (
            "id",
            "slug",
            "title",
            "title_en",
            "summary",
            "summary_en",
            "date",
            "content",
            "content_en",
            "tags",
            "stack",
            "draft",
            "images",
            "code_fragments",
        )
