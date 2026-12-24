import json
import logging

from django.http import StreamingHttpResponse
from rest_framework import status
from rest_framework.renderers import BaseRenderer, JSONRenderer
from rest_framework.response import Response
from rest_framework.views import APIView

from .agent import chat_with_assistant, get_assistant_status, stream_assistant_chat
from .serializers import ChatRequestSerializer
from .throttling import CloudflareScopedRateThrottle

logger = logging.getLogger(__name__)


class EventStreamRenderer(BaseRenderer):
    media_type = "text/event-stream"
    format = "txt"
    charset = "utf-8"

    def render(self, data, accepted_media_type=None, renderer_context=None):
        if isinstance(data, (bytes, str)):
            return data
        return json.dumps(data, ensure_ascii=False)


def _sse(event: str, payload: dict) -> str:
    return f"event: {event}\ndata: {json.dumps(payload, ensure_ascii=False)}\n\n"


class AssistantStatusView(APIView):
    def get(self, request):
        return Response(get_assistant_status())


class AssistantChatView(APIView):
    throttle_classes = [CloudflareScopedRateThrottle]
    throttle_scope = "assistant"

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
                            "El asistente aún no tiene configuradas las credenciales LLM_API_KEY / LLM_BASE_URL."
                            if data["lang"] == "es"
                            else "The assistant is not configured yet (missing LLM_API_KEY / LLM_BASE_URL)."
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
                        "No se pudo obtener respuesta del asistente en este momento."
                        if data["lang"] == "es"
                        else "Could not get a response from the assistant right now."
                    )
                },
                status=status.HTTP_502_BAD_GATEWAY,
            )

        return Response(result)


class AssistantChatStreamView(APIView):
    renderer_classes = [EventStreamRenderer, JSONRenderer]
    throttle_classes = [CloudflareScopedRateThrottle]
    throttle_scope = "assistant"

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
                        "Falta configurar LLM_API_KEY / LLM_BASE_URL en el backend."
                        if lang == "es"
                        else "LLM_API_KEY / LLM_BASE_URL is not configured in the backend."
                    )
                else:
                    msg = str(exc)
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
