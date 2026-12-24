from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import AboutParagraph, Education, Infrastructure, SpokenLanguage
from .serializers import (
    AboutParagraphSerializer,
    EducationSerializer,
    InfrastructureSerializer,
    SpokenLanguageSerializer,
)


class AboutOverviewView(APIView):
    permission_classes = [AllowAny]

    def get(self, request):
        about_qs = AboutParagraph.objects.filter(active=True)
        education_qs = Education.objects.filter(active=True)
        infra_qs = Infrastructure.objects.filter(active=True)
        languages_qs = SpokenLanguage.objects.filter(active=True)
        return Response(
            {
                "about": AboutParagraphSerializer(about_qs, many=True).data,
                "education": EducationSerializer(education_qs, many=True).data,
                "infrastructure": InfrastructureSerializer(infra_qs, many=True).data,
                "languages": SpokenLanguageSerializer(languages_qs, many=True).data,
            }
        )
