from django.contrib import admin, messages

from .models import KnowledgeDocument
from .store import sync_knowledge_base


@admin.register(KnowledgeDocument)
class KnowledgeDocumentAdmin(admin.ModelAdmin):
    list_display = ("title", "kind", "language", "active", "updated_at")
    list_filter = ("kind", "language", "active")
    search_fields = ("title", "content")
    actions = ["reindex_rag"]

    @admin.action(description="Reindexar base RAG ahora (blogs + CV)")
    def reindex_rag(self, request, queryset):
        stats = sync_knowledge_base()
        self.message_user(
            request,
            (
                f"RAG sincronizado: {stats['chunks']} chunks "
                f"({stats['blogs_indexed']} blogs, {stats['cv_indexed']} documentos de CV, "
                f"modo={stats['retrieval_mode']})."
            ),
            level=messages.SUCCESS,
        )
