from django.db import models
from django.utils import timezone


class Notice(models.Model):
    """Notice/Announcement model"""
    title = models.CharField(max_length=200)
    description = models.TextField()
    file = models.FileField(upload_to='notices/', blank=True, null=True)
    created_date = models.DateTimeField(default=timezone.now)
    is_active = models.BooleanField(default=True)
    
    class Meta:
        ordering = ['-created_date']
    
    def __str__(self):
        return self.title
