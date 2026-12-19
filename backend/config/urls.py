
from django.contrib import admin
from django.urls import path, include


urlpatterns = [
    path('admin/', admin.site.urls),

    # Jobs API
    path('api/', include('jobs.urls')),

    # Accounts API
    path('api/accounts/', include('accounts.urls')),

    # Applications API
    path('api/applications/', include('applications.urls')),

    # Notifications API
    path('api/notifications/', include('notifications.urls')),
]
