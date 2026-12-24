from django.contrib import admin
from .models import  Tag, Stack


admin.site.register(Stack)
admin.site.register(Tag)