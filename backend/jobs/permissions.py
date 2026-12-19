
from rest_framework.permissions import BasePermission


class IsEmployerOrAdmin(BasePermission):

    def has_permission(self, request, view):
        user = request.user

        return (
            user.is_authenticated
            and (
                user.is_superuser
                or getattr(user, 'role', None) == 'employer'
            )
        )


class IsJobOwnerOrAdmin(BasePermission):

    def has_object_permission(self, request, view, obj):
        user = request.user

        if user.is_superuser:
            return True

        return (
            user.is_authenticated
            and getattr(user, 'role', None) == 'employer'
            and obj.employer_id == user.id
        )
