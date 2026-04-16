# Task Manager

Full-stack task management app — Django REST Framework · React · PostgreSQL · WebSockets

## Stack

| Layer    | Tech |
|----------|------|
| Backend  | Django 4, Django REST Framework, simplejwt |
| Realtime | Django Channels + Redis (WebSockets) |
| Database | PostgreSQL 15 with composite indexes |
| Frontend | React 18 + Vite, React Router, Axios |
| Testing  | Locust (load testing) |

## Features

- JWT authentication with access/refresh token rotation
- Role-based access control (Admin / Manager / Member)
- Real-time task sync via WebSockets — no polling
- Optimized ORM queries (`select_related`, `prefetch_related`, composite DB indexes)
- Kanban board (To Do / In Progress / Done)

## Setup

### Prerequisites
- Python 3.10+
- Node 18+
- PostgreSQL 15
- Redis 7

### Backend

```bash
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install -r requirements.txt

# Create PostgreSQL database
# psql -U postgres -c "CREATE DATABASE taskmanager;"

python manage.py makemigrations accounts
python manage.py makemigrations tasks
python manage.py migrate
python manage.py createsuperuser
python manage.py runserver
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

App runs at http://localhost:5173  
API runs at http://localhost:8000

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/token/ | Get JWT tokens |
| POST | /api/token/refresh/ | Refresh access token |
| POST | /api/accounts/register/ | Register user |
| GET | /api/accounts/me/ | Current user |
| CRUD | /api/projects/ | Projects |
| CRUD | /api/tasks/ | Tasks |
| WS | ws://localhost:8000/ws/tasks/{id}/ | Real-time task sync |

## Load Testing

```bash
locust -f locustfile.py --host=http://localhost:8000 -u 50 -r 5
```
