from django.db import models
from django.utils import timezone


class ClassMaterial(models.Model):
    """Class Materials/Resources model"""
    title = models.CharField(max_length=200)
    description = models.TextField()
    link = models.URLField(blank=True, null=True, help_text='External link to material')
    file = models.FileField(upload_to='materials/', blank=True, null=True, help_text='Upload file directly')
    teacher = models.ForeignKey('users.Teacher', on_delete=models.CASCADE, related_name='materials')
    class_assigned = models.ForeignKey('classes.Class', on_delete=models.CASCADE, related_name='materials')
    subject = models.ForeignKey('academics.Subject', on_delete=models.SET_NULL, null=True, blank=True, related_name='materials')
    uploaded_date = models.DateTimeField(default=timezone.now)
    
    class Meta:
        ordering = ['-uploaded_date']
        verbose_name = 'Class Material'
        verbose_name_plural = 'Class Materials'
    
    def __str__(self):
        return f"{self.title} - {self.class_assigned}"
