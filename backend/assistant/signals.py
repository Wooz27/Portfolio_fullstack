import sys

from django.db import transaction
from django.db.models.signals import m2m_changed, post_delete, post_save
from django.dispatch import receiver

from blog.models import CodeFragment, Post
from .models import KnowledgeDocument
from .store import schedule_sync


def _should_skip_signals() -> bool:
    
    return any(cmd in sys.argv for cmd in ("migrate", "makemigrations", "collectstatic"))


def _trigger_sync() -> None:
    if _should_skip_signals():
        return
    transaction.on_commit(schedule_sync)


@receiver(post_save, sender=Post)
@receiver(post_delete, sender=Post)
def on_post_changed(sender, instance, **kwargs):
    _trigger_sync()


@receiver(post_save, sender=CodeFragment)
@receiver(post_delete, sender=CodeFragment)
def on_code_fragment_changed(sender, instance, **kwargs):
    _trigger_sync()


@receiver(m2m_changed, sender=Post.tags.through)
@receiver(m2m_changed, sender=Post.stack.through)
def on_post_taxonomy_changed(sender, instance, action, **kwargs):
    if action in ("post_add", "post_remove", "post_clear"):
        _trigger_sync()


@receiver(post_save, sender=KnowledgeDocument)
@receiver(post_delete, sender=KnowledgeDocument)
def on_knowledge_document_changed(sender, instance, **kwargs):
    _trigger_sync()
