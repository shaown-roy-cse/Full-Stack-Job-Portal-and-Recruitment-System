
from django.urls import path
from .views import (
    NotificationListView,
    NotificationReadView,
    UnreadNotificationCountView,
)

urlpatterns = [
    path('', NotificationListView.as_view(), name='notification-list'),
    path('<int:pk>/read/', NotificationReadView.as_view(), name='notification-read'),
    path('unread-count/', UnreadNotificationCountView.as_view(), name='unread-count'),
]
