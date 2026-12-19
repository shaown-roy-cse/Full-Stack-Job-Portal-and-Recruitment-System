
from pathlib import Path
from datetime import datetime

from django.http import FileResponse
from django.shortcuts import get_object_or_404
from django.db.models import Count, Q
from django.db.models.functions import TruncMonth
from django.utils import timezone

from rest_framework import generics, permissions
from rest_framework.exceptions import (
    ValidationError,
    NotFound,
    PermissionDenied,
)
from rest_framework.views import APIView
from rest_framework.response import Response

from .models import Application, Interview

from .serializers import (
    ApplicationSerializer,
    ApplicationStatusUpdateSerializer,
    ResumeUploadSerializer,
    InterviewSerializer,
)

from jobs.models import Job
from notifications.models import Notification


class ApplicationCreateView(generics.CreateAPIView):
    serializer_class = ApplicationSerializer
    permission_classes = [permissions.IsAuthenticated]

    def perform_create(self, serializer):
        job = serializer.validated_data['job']
        user = self.request.user

        if job.employer_id == user.id:
            raise PermissionDenied(
                "You cannot apply for your own job."
            )

        if Application.objects.filter(
            job=job,
            applicant=user
        ).exists():
            raise ValidationError(
                {"detail": "You have already applied for this job."}
            )

        application = serializer.save(
            applicant=user,
            applicant_name=(
                serializer.validated_data.get('applicant_name')
                or user.get_full_name()
                or user.username
            ),
            applicant_email=(
                serializer.validated_data.get('applicant_email')
                or user.email
            ),
        )

        if job.employer:
            Notification.objects.create(
                recipient=job.employer,
                title="New Job Application",
                message=(
                    f"{application.applicant_name} has applied "
                    f"for your job: {job.title}."
                )
            )


class MyApplicationsView(generics.ListAPIView):
    serializer_class = ApplicationSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Application.objects.filter(
            applicant=self.request.user
        ).select_related('job')


class EmployerApplicationsView(generics.ListAPIView):
    serializer_class = ApplicationSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        if self.request.user.role != 'employer':
            return Application.objects.none()

        return Application.objects.filter(
            job__employer=self.request.user
        ).select_related('job', 'applicant')


class EmployerShortlistedCandidatesView(generics.ListAPIView):
    serializer_class = ApplicationSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        if self.request.user.role != 'employer':
            return Application.objects.none()

        return Application.objects.filter(
            job__employer=self.request.user,
            status='Shortlisted'
        ).select_related('job', 'applicant')


class ApplicationStatusUpdateView(generics.UpdateAPIView):
    serializer_class = ApplicationStatusUpdateSerializer
    permission_classes = [permissions.IsAuthenticated]
    http_method_names = ['patch', 'options', 'head']

    def get_queryset(self):
        if self.request.user.role != 'employer':
            return Application.objects.none()

        return Application.objects.filter(
            job__employer=self.request.user
        )

    def perform_update(self, serializer):
        old_status = self.get_object().status
        updated_application = serializer.save()
        new_status = updated_application.status

        if old_status != new_status and updated_application.applicant:
            notification_messages = {
                'Reviewed': (
                    'Application Reviewed',
                    'Your job application has been reviewed.'
                ),
                'Shortlisted': (
                    'Application Shortlisted',
                    'Congratulations! Your application has been shortlisted.'
                ),
                'Rejected': (
                    'Application Rejected',
                    'Your job application has been rejected.'
                ),
                'Accepted': (
                    'Application Accepted',
                    'Congratulations! Your application has been accepted.'
                ),
            }

            notification_data = notification_messages.get(new_status)

            if notification_data:
                title, message = notification_data

                Notification.objects.create(
                    recipient=updated_application.applicant,
                    title=title,
                    message=message
                )


class ResumeUploadView(generics.UpdateAPIView):
    serializer_class = ResumeUploadSerializer
    permission_classes = [permissions.IsAuthenticated]
    http_method_names = ['patch', 'options', 'head']

    def get_queryset(self):
        return Application.objects.filter(
            applicant=self.request.user
        )


class SecureResumeDownloadView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request, pk):
        if request.user.role != 'employer':
            raise PermissionDenied(
                "Only employers can download resumes."
            )

        application = get_object_or_404(
            Application.objects.select_related('job'),
            pk=pk,
            job__employer=request.user
        )

        if not application.resume:
            raise NotFound("Resume not found.")

        response = FileResponse(
            application.resume.open('rb'),
            as_attachment=True,
            filename=Path(application.resume.name).name,
            content_type='application/pdf'
        )

        response['X-Content-Type-Options'] = 'nosniff'
        response['Cache-Control'] = 'private, no-store'

        return response


class EmployerAnalyticsView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        user = request.user

        if user.role != 'employer':
            raise PermissionDenied(
                "Only employers can access analytics."
            )

        applications = Application.objects.filter(
            job__employer=user
        )

        total_applications = applications.count()

        status_counts = applications.aggregate(
            pending=Count('id', filter=Q(status='Pending')),
            reviewed=Count('id', filter=Q(status='Reviewed')),
            shortlisted=Count('id', filter=Q(status='Shortlisted')),
            accepted=Count('id', filter=Q(status='Accepted')),
            rejected=Count('id', filter=Q(status='Rejected')),
        )

        now = timezone.now()

        current_month = now.replace(
            day=1,
            hour=0,
            minute=0,
            second=0,
            microsecond=0
        )

        months = []

        for i in range(11, -1, -1):
            month_number = current_month.month - i
            year = current_month.year

            while month_number <= 0:
                month_number += 12
                year -= 1

            months.append(datetime(year, month_number, 1))

        start_month = months[0]

        monthly_data = applications.filter(
            applied_at__gte=timezone.make_aware(start_month)
        ).annotate(
            month=TruncMonth('applied_at')
        ).values(
            'month'
        ).annotate(
            total=Count('id')
        ).order_by('month')

        monthly_lookup = {
            item['month'].strftime('%Y-%m'): item['total']
            for item in monthly_data
        }

        monthly_growth = []

        for month in months:
            month_key = month.strftime('%Y-%m')

            monthly_growth.append({
                'month': month.strftime('%b %Y'),
                'total': monthly_lookup.get(month_key, 0)
            })

        accepted = status_counts['accepted']

        hiring_success_rate = (
            round((accepted / total_applications) * 100, 2)
            if total_applications else 0
        )

        job_statistics = Job.objects.filter(
            employer=user
        ).annotate(
            total_applications=Count('applications'),
            pending=Count(
                'applications',
                filter=Q(applications__status='Pending')
            ),
            reviewed=Count(
                'applications',
                filter=Q(applications__status='Reviewed')
            ),
            shortlisted=Count(
                'applications',
                filter=Q(applications__status='Shortlisted')
            ),
            accepted=Count(
                'applications',
                filter=Q(applications__status='Accepted')
            ),
            rejected=Count(
                'applications',
                filter=Q(applications__status='Rejected')
            ),
        ).order_by('-total_applications', '-created_at')

        jobs_data = [
            {
                'job_id': job.id,
                'job_title': job.title,
                'company_name': job.company_name,
                'total_applications': job.total_applications,
                'pending': job.pending,
                'reviewed': job.reviewed,
                'shortlisted': job.shortlisted,
                'accepted': job.accepted,
                'rejected': job.rejected,
            }
            for job in job_statistics
        ]

        return Response({
            'total_applications': total_applications,
            'status_statistics': status_counts,
            'monthly_growth': monthly_growth,
            'hiring_success_rate': hiring_success_rate,
            'total_jobs': job_statistics.count(),
            'job_statistics': jobs_data,
        })


# ==========================================
# INTERVIEW SCHEDULING
# ==========================================

class ScheduleInterviewView(generics.CreateAPIView):
    serializer_class = InterviewSerializer
    permission_classes = [permissions.IsAuthenticated]

    def perform_create(self, serializer):
        user = self.request.user

        if user.role != 'employer':
            raise PermissionDenied(
                "Only employers can schedule interviews."
            )

        application = serializer.validated_data['application']

        if application.job.employer_id != user.id:
            raise PermissionDenied(
                "You cannot schedule an interview for this application."
            )

        if not application.applicant:
            raise ValidationError(
                "This application has no registered candidate."
            )

        interview = serializer.save(scheduled_by=user)

        interview_date = timezone.localtime(
            interview.scheduled_at
        ).strftime('%d %b %Y, %I:%M %p')

        interview_details = (
            f"Your interview for {application.job.title} "
            f"has been scheduled.\n"
            f"Date & Time: {interview_date}\n"
            f"Type: {interview.interview_type}\n"
        )

        if interview.interview_type == 'Online':
            interview_details += (
                f"Meeting Link: {interview.meeting_link}\n"
            )
        else:
            interview_details += (
                f"Location: {interview.location}\n"
            )

        interview_details += f"Notes: {interview.notes}"

        Notification.objects.create(
            recipient=application.applicant,
            title="Interview Scheduled",
            message=interview_details
        )


class EmployerUpcomingInterviewsView(generics.ListAPIView):
    serializer_class = InterviewSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        if self.request.user.role != 'employer':
            return Interview.objects.none()

        return Interview.objects.filter(
            application__job__employer=self.request.user,
            scheduled_at__gte=timezone.now(),
            status='Scheduled'
        ).select_related(
            'application',
            'application__job',
            'application__applicant',
            'scheduled_by'
        )


class CandidateUpcomingInterviewsView(generics.ListAPIView):
    serializer_class = InterviewSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Interview.objects.filter(
            application__applicant=self.request.user,
            scheduled_at__gte=timezone.now(),
            status='Scheduled'
        ).select_related(
            'application',
            'application__job',
            'application__applicant',
            'scheduled_by'
        )


# ==========================================
# INTERVIEW STATUS MANAGEMENT
# ==========================================

class InterviewStatusUpdateView(generics.UpdateAPIView):
    serializer_class = InterviewSerializer
    permission_classes = [permissions.IsAuthenticated]
    http_method_names = ['patch', 'options', 'head']

    def get_queryset(self):
        if self.request.user.role != 'employer':
            return Interview.objects.none()

        return Interview.objects.filter(
            application__job__employer=self.request.user
        ).select_related(
            'application',
            'application__job',
            'application__applicant'
        )

    def update(self, request, *args, **kwargs):
        partial = True
        instance = self.get_object()

        if instance.status != 'Scheduled':
            raise ValidationError(
                "Only scheduled interviews can be updated."
            )

        new_status = request.data.get('status')

        if new_status not in ['Completed', 'Cancelled']:
            raise ValidationError({
                'status': 'Status must be Completed or Cancelled.'
            })

        serializer = self.get_serializer(
            instance,
            data={'status': new_status},
            partial=partial
        )

        serializer.is_valid(raise_exception=True)

        old_status = instance.status
        updated_interview = serializer.save()

        applicant = updated_interview.application.applicant

        if applicant and old_status != updated_interview.status:
            Notification.objects.create(
                recipient=applicant,
                title=f"Interview {updated_interview.status}",
                message=(
                    f"Your interview for "
                    f"{updated_interview.application.job.title} "
                    f"has been marked as "
                    f"{updated_interview.status}."
                )
            )

        return Response(serializer.data)


# ==========================================
# EMPLOYER INTERVIEW HISTORY
# ==========================================

class EmployerInterviewHistoryView(generics.ListAPIView):
    serializer_class = InterviewSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        if self.request.user.role != 'employer':
            return Interview.objects.none()

        return Interview.objects.filter(
            application__job__employer=self.request.user,
            status__in=['Completed', 'Cancelled']
        ).select_related(
            'application',
            'application__job',
            'application__applicant',
            'scheduled_by'
        ).order_by('-scheduled_at')


# ==========================================
# INTERVIEW DETAILS
# ==========================================

class InterviewDetailsView(generics.RetrieveAPIView):
    serializer_class = InterviewSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user

        if user.role == 'employer':
            return Interview.objects.filter(
                application__job__employer=user
            ).select_related(
                'application',
                'application__job',
                'application__applicant',
                'scheduled_by'
            )

        return Interview.objects.filter(
            application__applicant=user
        ).select_related(
            'application',
            'application__job',
            'application__applicant',
            'scheduled_by'
        )
