from rest_framework import serializers
from .models import Work


class WorkSerializer(serializers.ModelSerializer):
    dateStart = serializers.DateField(source="date_start", read_only=True)
    dateEnd = serializers.SerializerMethodField()

    class Meta:
        model = Work
        fields = (
            "id",
            "company",
            "role",
            "role_en",
            "dateStart",
            "dateEnd",
            "content",
            "content_en",
        )

    def get_dateEnd(self, obj):
        if obj.date_end is None:
            return "Present"
        return obj.date_end.isoformat()
