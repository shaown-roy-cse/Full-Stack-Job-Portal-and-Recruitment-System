
from django.db import models
from django.conf import settings
from django.core.files.storage import FileSystemStorage
from jobs.models import Job


private_resume_storage = FileSystemStorage(
    location=settings.BASE_DIR / 'private_media'
)


class Application(models.Model):
    STATUS_CHOICES = [
        ('Pending', 'Pending'),
        ('Reviewed', 'Reviewed'),
        ('Shortlisted', 'Shortlisted'),
        ('Rejected', 'Rejected'),
        ('Accepted', 'Accepted'),
    ]

    job = models.ForeignKey(
        Job,
        on_delete=models.CASCADE,
        related_name='applications'
    )

    applicant = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        related_name='applications',
        blank=True,
        null=True
    )

    applicant_name = models.CharField(max_length=150, blank=True, default='')
    applicant_email = models.EmailField(blank=True, default='')
    phone = models.CharField(max_length=20, blank=True, default='')

    cover_letter = models.TextField(blank=True)

    resume = models.FileField(
        storage=private_resume_storage,
        upload_to='resumes/',
        blank=True,
        null=True
    )

    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default='Pending'
    )

    applied_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ('job', 'applicant')
        ordering = ['-applied_at']

    def __str__(self):
        return f"{self.applicant_name} - {self.job.title}"


class Interview(models.Model):

    INTERVIEW_TYPE_CHOICES = [
        ('Online', 'Online'),
        ('Offline', 'Offline'),
    ]

    STATUS_CHOICES = [
        ('Scheduled', 'Scheduled'),
        ('Completed', 'Completed'),
        ('Cancelled', 'Cancelled'),
    ]

    application = models.ForeignKey(
        Application,
        on_delete=models.CASCADE,
        related_name='interviews'
    )

    scheduled_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='scheduled_interviews'
    )

    scheduled_at = models.DateTimeField()

    interview_type = models.CharField(
        max_length=10,
        choices=INTERVIEW_TYPE_CHOICES,
        default='Online'
    )

    meeting_link = models.URLField(
        blank=True,
        null=True
    )

    location = models.CharField(
        max_length=255,
        blank=True,
        default=''
    )

    notes = models.TextField(
        blank=True,
        default=''
    )

    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default='Scheduled'
    )

    created_at = models.DateTimeField(auto_now_add=True)

    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['scheduled_at']

    def __str__(self):
        return (
            f"Interview - {self.application.applicant_name} "
            f"({self.scheduled_at})"
        )
