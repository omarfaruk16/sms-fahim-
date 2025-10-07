from rest_framework import viewsets
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.response import Response
from .models import Notice
from .serializers import NoticeSerializer


class NoticeViewSet(viewsets.ModelViewSet):
    """ViewSet for Notice management"""
    queryset = Notice.objects.all()
    serializer_class = NoticeSerializer
    
    def get_permissions(self):
        # Allow public access to list and retrieve active notices
        if self.action in ['list', 'retrieve']:
            return [AllowAny()]
        return [IsAuthenticated()]
    
    def get_queryset(self):
        # Public users only see active notices
        if not self.request.user.is_authenticated:
            return Notice.objects.filter(is_active=True)
        
        # Admin sees all notices
        if self.request.user.role == 'admin':
            return Notice.objects.all()
        
        # Authenticated users see active notices
        return Notice.objects.filter(is_active=True)
    
    def create(self, request, *args, **kwargs):
        # Only admin can create notices
        if request.user.role != 'admin':
            return Response({'error': 'Admin access required'}, status=403)
        return super().create(request, *args, **kwargs)
    
    def update(self, request, *args, **kwargs):
        # Only admin can update notices
        if request.user.role != 'admin':
            return Response({'error': 'Admin access required'}, status=403)
        return super().update(request, *args, **kwargs)
    
    def destroy(self, request, *args, **kwargs):
        # Only admin can delete notices
        if request.user.role != 'admin':
            return Response({'error': 'Admin access required'}, status=403)
        return super().destroy(request, *args, **kwargs)
