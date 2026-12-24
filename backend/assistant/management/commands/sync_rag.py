from django.core.management.base import BaseCommand

from assistant.store import sync_knowledge_base


class Command(BaseCommand):
    help = "Reconstruye el índice RAG a partir de los posts publicados y el CV."

    def handle(self, *args, **options):
        stats = sync_knowledge_base()
        self.stdout.write(
            self.style.SUCCESS(
                f"RAG sincronizado: {stats['chunks']} chunks "
                f"({stats['blogs_indexed']} blogs, {stats['cv_indexed']} documentos de CV, "
                f"modo={stats['retrieval_mode']})."
            )
        )
