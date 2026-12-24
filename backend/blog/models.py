from django.db import models
from django.utils.translation import gettext_lazy as _
from tags.models import Tag, Stack


class Post(models.Model):
    title = models.CharField(_("Title (ES)"), max_length=200)
    summary = models.CharField(_("Summary (ES)"), max_length=500)
    content = models.TextField(_("Content (ES)"))
    title_en = models.CharField(_("Title (EN)"), max_length=200, blank=True)
    summary_en = models.CharField(_("Summary (EN)"), max_length=500, blank=True)
    content_en = models.TextField(_("Content (EN)"), blank=True)
    tags = models.ManyToManyField(
        Tag, blank=True, related_name="posts_tags", verbose_name=_("Tags")
    )
    stack = models.ManyToManyField(
        Stack, blank=True, related_name="posts_stack", verbose_name=_("Stack")
    )
    slug = models.SlugField(_("Slug"), max_length=200, unique=True)
    draft = models.BooleanField(_("Draft"), default=False)
    created_at = models.DateTimeField(_("Created at"), auto_now_add=True)
    updated_at = models.DateTimeField(_("Updated at"), auto_now=True)

    class Meta:
        verbose_name = _("Post")
        verbose_name_plural = _("Posts")
        ordering = ("-created_at",)

    def __str__(self):
        return self.title


def self_path(instance, filename):
    return f"blog/{instance.post_id}/{filename}"


class Image(models.Model):
    post = models.ForeignKey(
        Post, on_delete=models.CASCADE, related_name="images", verbose_name=_("Post")
    )
    file = models.ImageField(_("Image file"), upload_to=self_path)

    class Meta:
        verbose_name = _("Image")
        verbose_name_plural = _("Images")

    def __str__(self):
        return f"{self.post.title} - {self.file.name}"


class CodeFragment(models.Model):
    post = models.ForeignKey(
        Post,
        on_delete=models.CASCADE,
        related_name="code_fragments",
        verbose_name=_("Post"),
    )
    title = models.CharField(_("Title"), max_length=200)
    code = models.TextField(_("Code"))

    class Meta:
        verbose_name = _("Code fragment")
        verbose_name_plural = _("Code fragments")

    def __str__(self):
        return self.title
