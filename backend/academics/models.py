from django.db import models


class Subject(models.Model):
    name = models.CharField(max_length=100, unique=True)
    code = models.CharField(max_length=20, blank=True, null=True)
    description = models.TextField(blank=True, null=True)
    classes = models.ManyToManyField('classes.Class', related_name='subjects', blank=True)

    class Meta:
        ordering = ['name']

    def __str__(self):
        return self.name


class AttendanceRecord(models.Model):
    STATUS_CHOICES = (
        ('present', 'Present'),
        ('absent', 'Absent'),
    )
    date = models.DateField()
    student = models.ForeignKey('users.Student', on_delete=models.CASCADE, related_name='attendance_records')
    class_assigned = models.ForeignKey('classes.Class', on_delete=models.CASCADE, related_name='attendance_records')
    subject = models.ForeignKey('academics.Subject', on_delete=models.SET_NULL, null=True, blank=True, related_name='attendance_records')
    status = models.CharField(max_length=10, choices=STATUS_CHOICES)
    marked_by = models.ForeignKey('users.Teacher', on_delete=models.SET_NULL, null=True, blank=True, related_name='attendance_marked')
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ('date', 'student')
        ordering = ['-date', 'student__user__first_name']

    def __str__(self):
        return f"{self.date} - {self.student} - {self.status}"


class TimetableSlot(models.Model):
    WEEKDAY_CHOICES = [(i, day) for i, day in enumerate(['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'])]
    class_assigned = models.ForeignKey('classes.Class', on_delete=models.CASCADE, related_name='timetable_slots')
    weekday = models.IntegerField(choices=WEEKDAY_CHOICES)
    start_time = models.TimeField()
    end_time = models.TimeField()
    subject = models.ForeignKey(Subject, on_delete=models.SET_NULL, null=True, blank=True, related_name='timetable_slots')
    teacher = models.ForeignKey('users.Teacher', on_delete=models.SET_NULL, null=True, blank=True, related_name='timetable_slots')

    class Meta:
        ordering = ['class_assigned', 'weekday', 'start_time']
        unique_together = ('class_assigned', 'weekday', 'start_time')

    def __str__(self):
        return f"{self.class_assigned} - {self.get_weekday_display()} {self.start_time}-{self.end_time}"
