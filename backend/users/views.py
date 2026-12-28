from datetime import timedelta
from zoneinfo import ZoneInfo, ZoneInfoNotFoundError

from django.db.models import Count, Sum
from django.db.models.functions import TruncDate
from django.utils import timezone
from rest_framework import generics
from rest_framework.exceptions import ValidationError
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response

from kanban.models import KanbanItem
from .serializers import ActivitySerializer, ProfileSerializer, RegisterSerializer


class RegisterView(generics.CreateAPIView):
    serializer_class = RegisterSerializer
    permission_classes = [AllowAny]


class ProfileView(generics.RetrieveUpdateAPIView):
    permission_classes = [IsAuthenticated]
    serializer_class = ProfileSerializer
    http_method_names = ["get", "patch", "head", "options"]

    def get_object(self):
        return self.request.user


class ActivityView(generics.CreateAPIView):
    permission_classes = [IsAuthenticated]
    serializer_class = ActivitySerializer

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)

    def get(self, request):
        try:
            zone = ZoneInfo(request.query_params.get("tz", "UTC"))
        except (ValueError, ZoneInfoNotFoundError):
            raise ValidationError("Zona horaria desconocida.")
        today = timezone.localdate(timezone=zone)
        start = today - timedelta(days=6)
        days = {str(start + timedelta(days=i)): {"focus": 0, "meditation": 0} for i in range(7)}
        user = request.user
        recent = user.activities.annotate(day=TruncDate("completed_at", tzinfo=zone)).filter(
            day__range=(start, today)
        ).values("day", "kind").annotate(minutes=Sum("minutes"))
        for row in recent:
            days[str(row["day"])][row["kind"]] = row["minutes"]
        totals = user.activities.values("kind").annotate(minutes=Sum("minutes"), sessions=Count("pk"))
        return Response({
            "days": days,
            "totals": {row["kind"]: row for row in totals},
            "lists": user.kanban_lists.count(),
            "tasks": KanbanItem.objects.filter(kanban_list__user=user).count(),
        })
