import re
from rest_framework import serializers


class ChatRequestSerializer(serializers.Serializer):
    message = serializers.CharField(min_length=1, max_length=600, trim_whitespace=True)
    thread_id = serializers.CharField(
        required=False, allow_blank=True, max_length=64, default=""
    )
    lang = serializers.ChoiceField(choices=("es", "en"), default="es")
    current_slug = serializers.CharField(
        required=False, allow_blank=True, allow_null=True, max_length=200, default=""
    )

    def validate_thread_id(self, value: str) -> str:
        clean = value.strip()
        if clean and not re.fullmatch(r"[A-Za-z0-9_-]{16,64}", clean):
            raise serializers.ValidationError(
                "Invalid thread_id format (must be 16-64 alphanumeric/hyphen chars)."
            )
        return clean
