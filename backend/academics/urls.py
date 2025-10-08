from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import SubjectViewSet, AttendanceViewSet, TimetableSlotViewSet

router = DefaultRouter()
router.register(r'subjects', SubjectViewSet, basename='subject')
router.register(r'attendance', AttendanceViewSet, basename='attendance')
router.register(r'timetable', TimetableSlotViewSet, basename='timetable')

urlpatterns = [
    path('', include(router.urls)),
]

