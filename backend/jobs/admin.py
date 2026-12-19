from django.contrib import admin
from .models import Job


@admin.register(Job)
class JobAdmin(admin.ModelAdmin):
    list_display = (
        'title',
        'company_name',
        'location',
        'job_type',
        'application_deadline',
        'created_at',
    )

    list_filter = ('job_type', 'location')

    search_fields = ('title', 'company_name', 'location')

    ordering = ('-created_at',)