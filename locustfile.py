from locust import HttpUser, task, between

class TaskUser(HttpUser):
    wait_time = between(1, 3)

    def on_start(self):
        res = self.client.post('/api/token/', json={'username': 'admin', 'password': 'admin1234'})
        self.token = res.json().get('access', '')

    @task(3)
    def list_tasks(self):
        self.client.get('/api/tasks/', headers={'Authorization': f'Bearer {self.token}'})

    @task(1)
    def list_projects(self):
        self.client.get('/api/projects/', headers={'Authorization': f'Bearer {self.token}'})

    @task(1)
    def create_task(self):
        self.client.post('/api/tasks/', json={
            'title': 'Load test task', 'project': 1, 'priority': 'medium'
        }, headers={'Authorization': f'Bearer {self.token}'})
