
from django.urls import path

from .views import (
    ApplicationCreateView,
    MyApplicationsView,
    EmployerApplicationsView,
    EmployerShortlistedCandidatesView,
    ApplicationStatusUpdateView,
    ResumeUploadView,
    SecureResumeDownloadView,
    EmployerAnalyticsView,
    ScheduleInterviewView,
    EmployerUpcomingInterviewsView,
    CandidateUpcomingInterviewsView,
    InterviewStatusUpdateView,
    EmployerInterviewHistoryView,
    InterviewDetailsView,
)

urlpatterns = [
    path(
        'apply/',
        ApplicationCreateView.as_view(),
        name='apply-job'
    ),

    path(
        'my-applications/',
        MyApplicationsView.as_view(),
        name='my-applications'
    ),

    path(
        'employer-applications/',
        EmployerApplicationsView.as_view(),
        name='employer-applications'
    ),

    path(
        'employer-shortlisted/',
        EmployerShortlistedCandidatesView.as_view(),
        name='employer-shortlisted'
    ),

    path(
        'employer-analytics/',
        EmployerAnalyticsView.as_view(),
        name='employer-analytics'
    ),

    # Interview Scheduling APIs

    path(
        'schedule-interview/',
        ScheduleInterviewView.as_view(),
        name='schedule-interview'
    ),

    path(
        'employer-upcoming-interviews/',
        EmployerUpcomingInterviewsView.as_view(),
        name='employer-upcoming-interviews'
    ),

    path(
        'my-upcoming-interviews/',
        CandidateUpcomingInterviewsView.as_view(),
        name='my-upcoming-interviews'
    ),

    # Interview Details API

    path(
        'interviews/<int:pk>/',
        InterviewDetailsView.as_view(),
        name='interview-details'
    ),

    # Interview Status Management API

    path(
        'interviews/<int:pk>/update-status/',
        InterviewStatusUpdateView.as_view(),
        name='update-interview-status'
    ),

    # Employer Interview History API

    path(
        'employer-interview-history/',
        EmployerInterviewHistoryView.as_view(),
        name='employer-interview-history'
    ),

    # Application APIs

    path(
        '<int:pk>/update-status/',
        ApplicationStatusUpdateView.as_view(),
        name='update-application-status'
    ),

    path(
        '<int:pk>/upload-resume/',
        ResumeUploadView.as_view(),
        name='upload-resume'
    ),

    path(
        '<int:pk>/download-resume/',
        SecureResumeDownloadView.as_view(),
        name='download-resume'
    ),
]
