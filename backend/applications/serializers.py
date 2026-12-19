
from rest_framework import serializers
from .models import Application, Interview


def validate_resume_file(value):
    if not value:
        return value

    if not value.name.lower().endswith('.pdf'):
        raise serializers.ValidationError(
            "Only PDF files are allowed."
        )

    if value.size > 5 * 1024 * 1024:
        raise serializers.ValidationError(
            "Resume file size cannot exceed 5 MB."
        )

    header = value.read(5)
    value.seek(0)

    if header != b'%PDF-':
        raise serializers.ValidationError(
            "Invalid PDF file."
        )

    return value


class ApplicationSerializer(serializers.ModelSerializer):

    applicant_name = serializers.SerializerMethodField()
    applicant_email = serializers.SerializerMethodField()

    job_title = serializers.CharField(
        source='job.title',
        read_only=True
    )

    resume = serializers.FileField(
        required=False,
        allow_null=True,
        write_only=True
    )

    resume_download_url = serializers.SerializerMethodField()

    class Meta:
        model = Application
        fields = '__all__'
        read_only_fields = (
            'applicant',
            'status',
            'applied_at',
            'applicant_name',
            'applicant_email',
        )

    def get_applicant_name(self, obj):
        if obj.applicant_name:
            return obj.applicant_name

        if obj.applicant:
            full_name = obj.applicant.get_full_name().strip()

            if full_name:
                return full_name

            return obj.applicant.username

        return "Unknown Candidate"

    def get_applicant_email(self, obj):
        if obj.applicant_email:
            return obj.applicant_email

        if obj.applicant:
            return obj.applicant.email or ""

        return ""

    def get_resume_download_url(self, obj):
        if obj.resume:
            return f'/api/applications/{obj.id}/download-resume/'

        return None

    def validate_resume(self, value):
        return validate_resume_file(value)


class ApplicationStatusUpdateSerializer(serializers.ModelSerializer):

    class Meta:
        model = Application
        fields = ('status',)


class ResumeUploadSerializer(serializers.ModelSerializer):

    class Meta:
        model = Application
        fields = ('resume',)

    def validate_resume(self, value):
        return validate_resume_file(value)


class InterviewSerializer(serializers.ModelSerializer):

    applicant_name = serializers.CharField(
        source='application.applicant_name',
        read_only=True
    )

    applicant_email = serializers.CharField(
        source='application.applicant_email',
        read_only=True
    )

    applicant_phone = serializers.CharField(
        source='application.phone',
        read_only=True
    )

    job_title = serializers.CharField(
        source='application.job.title',
        read_only=True
    )

    class Meta:
        model = Interview
        fields = '__all__'

        read_only_fields = (
            'scheduled_by',
            'created_at',
            'updated_at',
        )

    def validate(self, attrs):
        interview_type = attrs.get(
            'interview_type',
            getattr(self.instance, 'interview_type', 'Online')
        )

        meeting_link = attrs.get(
            'meeting_link',
            getattr(self.instance, 'meeting_link', None)
        )

        location = attrs.get(
            'location',
            getattr(self.instance, 'location', '')
        )

        if interview_type == 'Online' and not meeting_link:
            raise serializers.ValidationError({
                'meeting_link': 'Meeting link is required for online interviews.'
            })

        if interview_type == 'Offline' and not location:
            raise serializers.ValidationError({
                'location': 'Location is required for offline interviews.'
            })

        return attrs
