from django.contrib.auth.password_validation import validate_password
from .models import Activity
from django.contrib.auth import get_user_model
from rest_framework import serializers

User = get_user_model()

def validate_handle(value):
    if "@" in value:
        raise serializers.ValidationError("Escribe el nombre de usuario sin @.")
    return value


class RegisterSerializer(serializers.ModelSerializer):
    first_name = serializers.CharField(max_length=150)
    validate_username = staticmethod(validate_handle)

    password = serializers.CharField(
        write_only = True,
        min_length=8,
        trim_whitespace=False,
    )

    class Meta:
        model = User
        fields = ["id", "first_name", "username", "email", "password"]

    def create(self, validated_data):
        return User.objects.create_user(**validated_data)

class ProfileSerializer(serializers.ModelSerializer):
    daily_goal = serializers.IntegerField(min_value=1, max_value=1440)
    current_password = serializers.CharField(write_only=True, required=False, trim_whitespace=False)
    new_password = serializers.CharField(write_only=True, required=False, min_length=8, trim_whitespace=False)

    class Meta:
        model = User
        fields = ["id", "username", "email", "first_name", "last_name", "date_joined",
                  "daily_goal", "alarm_sound", "current_password", "new_password"]
        read_only_fields = ["id", "date_joined"]

    def validate_username(self, value):
        if value == self.instance.username:
            return value
        return validate_handle(value)

    def validate(self, attrs):
        current = attrs.pop("current_password", "")
        if attrs.get("email", self.instance.email) != self.instance.email or "new_password" in attrs:
            if not self.instance.check_password(current):
                raise serializers.ValidationError("Confirma tu contraseña actual para cambiar el correo o la contraseña.")
        if "new_password" in attrs:
            validate_password(attrs["new_password"], self.instance)
        return attrs

    def update(self, instance, validated_data):
        password = validated_data.pop("new_password", None)
        if password:
            instance.set_password(password)
        return super().update(instance, validated_data)


class ActivitySerializer(serializers.ModelSerializer):
    minutes = serializers.IntegerField(min_value=1, max_value=1440)

    class Meta:
        model = Activity
        fields = ["kind", "minutes"]
