from django.urls import path

from .views import AssistantChatStreamView, AssistantChatView, AssistantStatusView

urlpatterns = [
    path("assistant/status/", AssistantStatusView.as_view(), name="assistant-status"),
    path("assistant/chat/", AssistantChatView.as_view(), name="assistant-chat"),
    path(
        "assistant/chat/stream/",
        AssistantChatStreamView.as_view(),
        name="assistant-chat-stream",
    ),
]
