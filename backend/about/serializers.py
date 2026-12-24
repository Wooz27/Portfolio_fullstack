from rest_framework import serializers

from .models import AboutParagraph, Education, Infrastructure, SpokenLanguage


class AboutParagraphSerializer(serializers.ModelSerializer):
    class Meta:
        model = AboutParagraph
        fields = ("id", "content", "content_en", "order")


class EducationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Education
        fields = (
            "id",
            "title",
            "title_en",
            "institution",
            "period",
            "period_en",
            "description",
            "description_en",
            "order",
        )


class InfrastructureSerializer(serializers.ModelSerializer):
    class Meta:
        model = Infrastructure
        fields = ("id", "title", "title_en", "description", "description_en", "order")


class SpokenLanguageSerializer(serializers.ModelSerializer):
    class Meta:
        model = SpokenLanguage
        fields = ("id", "name", "name_en", "level", "level_en", "order")
