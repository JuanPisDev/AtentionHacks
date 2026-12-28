from django.contrib.auth import get_user_model
from rest_framework.test import APITestCase
from .models import KanbanList, KanbanItem


class BoardTests(APITestCase):
    def test_task_lifecycle(self):
        user = get_user_model().objects.create_user(username="ana", email="ana@example.org")
        self.client.force_authenticate(user)
        lists = "/api/kanban/lists/"
        items = "/api/kanban/items/"
        first, second = [
            self.client.post(lists, {"listTitle": name}).data["id"]
            for name in ("Pendiente", "En curso")
        ]
        task = self.client.post(items, {"kanban_list": first, "text": "Leer"})
        self.assertEqual(task.status_code, 201)
        url = f"{items}{task.data['id']}/"
        self.assertEqual(self.client.patch(url, {"kanban_list": second}).status_code, 200)
        self.assertEqual(self.client.get(lists).data[1]["items"][0]["text"], "Leer")
        self.assertEqual(self.client.delete(url).status_code, 204)
        self.assertFalse(KanbanItem.objects.exists())

    def test_assignment_is_scoped_to_account(self):
        users = [get_user_model().objects.create_user(username=n, email=f"{n}@example.org")
                 for n in ("ana", "luz")]
        self.client.force_authenticate(users[0])
        own, other = [KanbanList.objects.create(user=u, list_title="Lista") for u in users]
        task = KanbanItem.objects.create(kanban_list=own, text="Leer")
        url = "/api/kanban/items/"
        self.assertEqual(self.client.post(url, {"kanban_list": other.pk, "text": "Leer"}).status_code, 400)
        self.assertEqual(self.client.patch(f"{url}{task.pk}/", {"kanban_list": other.pk}).status_code, 400)
        task.refresh_from_db()
        self.assertEqual(task.kanban_list, own)
