from django.db import models
from tags.models import Tag, Stack


class Post(models.Model):
    title = models.CharField(max_length=200)
    summary = models.CharField(max_length=500)
    content = models.TextField()
    title_en = models.CharField("title (EN)", max_length=200, blank=True)
    summary_en = models.CharField("summary (EN)", max_length=500, blank=True)
    content_en = models.TextField("content (EN)", blank=True)
    tags = models.ManyToManyField(Tag, blank=True, related_name="posts_tags")
    stack = models.ManyToManyField(Stack, blank=True, related_name="posts_stack")
    slug = models.SlugField(max_length=200, unique=True)
    draft = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return self.title


def self_path(instance, filename):
    return f"blog/{instance.post_id}/{filename}"


class Image(models.Model):
    post = models.ForeignKey(Post, on_delete=models.CASCADE, related_name="images")
    file = models.ImageField(upload_to=self_path)

    def __str__(self):
        return f"{self.post.title} - {self.file.name}"


class CodeFragment(models.Model):
    post = models.ForeignKey(Post, on_delete=models.CASCADE, related_name="code_fragments")
    title = models.CharField(max_length=200)
    code = models.TextField()

    def __str__(self):
        return self.title
