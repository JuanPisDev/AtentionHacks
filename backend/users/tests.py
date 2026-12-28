from rest_framework.test import APITestCase


class RegistrationTests(APITestCase):
    def test_register_and_login(self):
        credentials = {"email": "demo@example.invalid", "password": "Prueba-local-987"}
        data = {"first_name": "Juan Pablo", "username": "juanpablo", **credentials}
        register = "/api/auth/register/"
        response = self.client.post(register, data, format="json")
        self.assertEqual(response.status_code, 201)
        self.assertNotIn("password", response.data)
        login = self.client.post("/api/auth/login/", credentials, format="json")
        self.assertEqual(login.status_code, 200)
        self.assertIn("access", login.data)
        self.assertIn("refresh", login.data)
        self.client.credentials(HTTP_AUTHORIZATION="Bearer " + login.data["access"])
        profile = self.client.get("/api/profile/")
        self.assertEqual(profile.data["first_name"], "Juan Pablo")
        self.assertEqual(profile.data["username"], "juanpablo")
        self.client.credentials()
        duplicate = self.client.post(register, data, format="json")
        self.assertEqual(duplicate.status_code, 400)
        self.assertIn("email", duplicate.data)
        self.assertIn("username", duplicate.data)


    def test_registration_requires_name_and_plain_handle(self):
        data = {"email": "demo@example.invalid", "password": "Prueba-local-987",
                "first_name": "   ", "username": "@demo"}
        result = self.client.post("/api/auth/register/", data, format="json")
        self.assertEqual(result.status_code, 400)
        self.assertIn("first_name", result.data)
        self.assertIn("username", result.data)


class ProfileTests(APITestCase):
    def setUp(self):
        from .models import User
        self.user = User.objects.create_user(username="yo", email="yo@example.org", password="Inicial-9876")
        self.other = User.objects.create_user(username="otra", email="otra@example.org")
        self.url = "/api/profile/"
        self.client.force_authenticate(self.user)

    def test_profile_changes(self):
        result = self.client.patch(self.url, {"first_name":"Ana", "daily_goal":35, "alarm_sound":False,
                                              "id":self.other.pk, "is_staff":True}, format="json")
        self.assertEqual(result.status_code, 200)
        self.user.refresh_from_db()
        self.assertFalse(self.user.is_staff)
        self.assertFalse(self.user.alarm_sound)
        self.assertEqual(self.user.daily_goal, 35)
        self.assertEqual(self.user.first_name, "Ana")
        self.assertEqual(self.client.patch(self.url, {"daily_goal":0}).status_code, 400)
        self.assertEqual(self.client.patch(self.url, {"username":"otra"}).status_code, 400)
        self.client.force_authenticate(None)
        self.assertEqual(self.client.get(self.url).status_code, 401)

    def test_password_and_email(self):
        changes = {"email":"nuevo@example.org", "new_password":"Cambio-largo-2189"}
        self.assertEqual(self.client.patch(self.url, changes).status_code, 400)
        changes["current_password"] = "Inicial-9876"
        result = self.client.patch(self.url, changes)
        self.assertEqual(result.status_code, 200)
        self.assertNotIn("new_password", result.data)
        self.user.refresh_from_db()
        self.assertTrue(self.user.check_password(changes["new_password"]))
        self.assertEqual(self.user.email, changes["email"])

    def test_personal_activity(self):
        url = self.url + "activity/"
        self.other.activities.create(kind="focus", minutes=45)
        self.other.kanban_lists.create(list_title="Privada")
        for kind in ["focus", "meditation"]:
            self.assertEqual(self.client.post(url, {"kind":kind, "minutes":25}).status_code, 201)
        stats = self.client.get(url + "?tz=America/Bogota").data
        self.assertEqual(stats["lists"], 0)
        self.assertEqual(len(stats["days"]), 7)
        self.assertEqual(stats["totals"]["focus"]["minutes"], 25)
        self.assertEqual(list(stats["days"].values())[-1]["meditation"], 25)
        self.assertEqual(self.client.post(url, {"kind":"focus", "minutes":0}).status_code, 400)
