from django.contrib import admin, messages
from django.utils.translation import gettext as _, gettext_lazy as _l

from .models import KnowledgeDocument
from .store import sync_knowledge_base


@admin.register(KnowledgeDocument)
class KnowledgeDocumentAdmin(admin.ModelAdmin):
    list_display = ("title", "kind", "language", "active", "updated_at")
    list_filter = ("kind", "language", "active")
    search_fields = ("title", "content")
    actions = ["reindex_rag"]

    @admin.action(description=_l("Reindex RAG knowledge base now (blogs + CV)"))
    def reindex_rag(self, request, queryset):
        stats = sync_knowledge_base()
        self.message_user(
            request,
            _(
                "RAG synced: %(chunks)s chunks (%(blogs)s blogs, %(cv)s CV documents, mode=%(mode)s)."
            )
            % {
                "chunks": stats["chunks"],
                "blogs": stats["blogs_indexed"],
                "cv": stats["cv_indexed"],
                "mode": stats["retrieval_mode"],
            },
            level=messages.SUCCESS,
        )
