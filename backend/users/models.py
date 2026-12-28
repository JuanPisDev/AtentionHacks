from django.contrib.auth.models import AbstractUser
from django.db import models

class User(AbstractUser):
    email = models.EmailField(
        unique=True,
        verbose_name="Correo electrónico",
    )

    USERNAME_FIELD = "email"
    REQUIRED_FIELDS = ["username"]

    daily_goal = models.PositiveSmallIntegerField(default=60)
    alarm_sound = models.BooleanField(default=True)


class Activity(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name="activities")
    kind = models.CharField(max_length=12, choices=[("focus", "Pomodoro"), ("meditation", "Meditación")])
    minutes = models.PositiveSmallIntegerField()
    completed_at = models.DateTimeField(auto_now_add=True, db_index=True)
