from django.db import models


class Work(models.Model):
    company = models.CharField(max_length=200)
    role = models.CharField(max_length=200)
    date_start = models.DateField()
    date_end = models.DateField(blank=True, null=True)
    content = models.TextField(blank=True)

    def __str__(self):
        return f"{self.role} - {self.company}"
