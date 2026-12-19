
from rest_framework import generics, permissions
from .models import Job
from .serializers import JobSerializer
from .permissions import IsEmployerOrAdmin, IsJobOwnerOrAdmin


class JobListAPIView(generics.ListCreateAPIView):
    queryset = Job.objects.all().order_by('-created_at')
    serializer_class = JobSerializer

    def get_permissions(self):
        if self.request.method == 'POST':
            return [IsEmployerOrAdmin()]
        return [permissions.AllowAny()]

    def perform_create(self, serializer):
        serializer.save(employer=self.request.user)


class JobDetailAPIView(generics.RetrieveUpdateDestroyAPIView):
    queryset = Job.objects.all()
    serializer_class = JobSerializer

    def get_permissions(self):
        if self.request.method in ['PUT', 'PATCH', 'DELETE']:
            return [IsEmployerOrAdmin(), IsJobOwnerOrAdmin()]
        return [permissions.AllowAny()]
