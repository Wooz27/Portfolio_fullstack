import json
import logging

from django.http import StreamingHttpResponse
from rest_framework import status
from rest_framework.permissions import AllowAny
from rest_framework.renderers import BaseRenderer, JSONRenderer
from rest_framework.response import Response
from rest_framework.views import APIView

from .agent import (
    chat_with_assistant,
    get_assistant_status,
    is_llm_configured,
    stream_assistant_chat,
)
from .serializers import ChatRequestSerializer
from .throttling import (
    CloudflareAssistantBurstThrottle,
    CloudflareAssistantDailyThrottle,
)

logger = logging.getLogger(__name__)


class EventStreamRenderer(BaseRenderer):
    media_type = "text/event-stream"
    format = "txt"
    charset = "utf-8"

    def render(self, data, accepted_media_type=None, renderer_context=None):
        if isinstance(data, (bytes, str)):
            return data
        return json.dumps(data, ensure_ascii=False)


class AssistantStatusView(APIView):
    permission_classes = [AllowAny]

    def get(self, request):
        if request.user and request.user.is_authenticated and request.user.is_staff:
            return Response(get_assistant_status())
        return Response({"name": "Lila", "online": is_llm_configured()})


class AssistantChatView(APIView):
    authentication_classes = []
    permission_classes = [AllowAny]
    throttle_classes = [CloudflareAssistantBurstThrottle, CloudflareAssistantDailyThrottle]

    def post(self, request):
        serializer = ChatRequestSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data

        try:
            result = chat_with_assistant(
                message=data["message"],
                thread_id=data.get("thread_id") or None,
                lang=data["lang"],
                current_slug=data.get("current_slug") or None,
            )
        except RuntimeError as exc:
            if str(exc) == "LLM_NOT_CONFIGURED":
                return Response(
                    {
                        "detail": (
                            "Lila aún no está configurada en el servidor."
                            if data["lang"] == "es"
                            else "Lila is not configured on the server yet."
                        )
                    },
                    status=status.HTTP_503_SERVICE_UNAVAILABLE,
                )
            raise
        except Exception as exc:
            logger.exception("Assistant chat failed: %s", exc)
            return Response(
                {
                    "detail": (
                        "No se pudo obtener respuesta en este momento."
                        if data["lang"] == "es"
                        else "Could not get a response right now."
                    )
                },
                status=status.HTTP_502_BAD_GATEWAY,
            )

        return Response(result)


class AssistantChatStreamView(APIView):
    authentication_classes = []
    permission_classes = [AllowAny]
    renderer_classes = [EventStreamRenderer, JSONRenderer]
    throttle_classes = [CloudflareAssistantBurstThrottle, CloudflareAssistantDailyThrottle]

    def post(self, request):
        serializer = ChatRequestSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data
        lang = data["lang"]

        def event_stream():
            try:
                for item in stream_assistant_chat(
                    message=data["message"],
                    thread_id=data.get("thread_id") or None,
                    lang=lang,
                    current_slug=data.get("current_slug") or None,
                ):
                    event_name = item.pop("event", "message")
                    yield _sse(event_name, item)
            except RuntimeError as exc:
                if str(exc) == "LLM_NOT_CONFIGURED":
                    msg = (
                        "Lila aún no está configurada en el servidor."
                        if lang == "es"
                        else "Lila is not configured on the server yet."
                    )
                else:
                    msg = (
                        "No se pudo completar la respuesta en este momento."
                        if lang == "es"
                        else "Could not complete the response right now."
                    )
                yield _sse("error", {"detail": msg})
            except Exception as exc:
                logger.exception("Assistant stream failed: %s", exc)
                msg = (
                    "No se pudo completar la respuesta en este momento."
                    if lang == "es"
                    else "Could not complete the response right now."
                )
                yield _sse("error", {"detail": msg})

        response = StreamingHttpResponse(
            event_stream(),
            content_type="text/event-stream; charset=utf-8",
        )
        response["Cache-Control"] = "no-cache"
        response["X-Accel-Buffering"] = "no"
        return response


def _sse(event: str, payload: dict) -> str:
    return f"event: {event}\ndata: {json.dumps(payload, ensure_ascii=False)}\n\n"
