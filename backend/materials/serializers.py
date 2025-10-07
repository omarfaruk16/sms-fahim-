from rest_framework import serializers
from .models import ClassMaterial


class ClassMaterialSerializer(serializers.ModelSerializer):
    """Serializer for ClassMaterial model"""
    teacher_name = serializers.SerializerMethodField()
    class_name = serializers.SerializerMethodField()
    
    class Meta:
        model = ClassMaterial
        fields = ['id', 'title', 'description', 'link', 'file', 'teacher', 
                  'teacher_name', 'class_assigned', 'class_name', 'uploaded_date']
        read_only_fields = ['id', 'uploaded_date', 'teacher_name', 'class_name']
    
    def get_teacher_name(self, obj):
        return obj.teacher.user.get_full_name()
    
    def get_class_name(self, obj):
        return str(obj.class_assigned)


class ClassMaterialCreateSerializer(serializers.ModelSerializer):
    """Serializer for creating ClassMaterial"""
    
    class Meta:
        model = ClassMaterial
        fields = ['id', 'title', 'description', 'link', 'file', 'class_assigned', 'uploaded_date']
        read_only_fields = ['id', 'uploaded_date']
    
    def create(self, validated_data):
        # Teacher is set from request.user in the view
        return super().create(validated_data)
