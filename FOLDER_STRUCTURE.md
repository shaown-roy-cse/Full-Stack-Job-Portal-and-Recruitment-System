# JobPortal - Project Folder Structure

## 1. Root Directory

JobPortal/
│
├── frontend/
├── backend/
│
├── ARCHITECTURE.md
├── DATABASE_DESIGN.md
├── API_DESIGN.md
└── FOLDER_STRUCTURE.md

## 2. Frontend Structure

frontend/
│
├── public/
│
├── src/
│   ├── assets/
│   ├── components/
│   ├── pages/
│   ├── layouts/
│   ├── services/
│   ├── hooks/
│   ├── context/
│   ├── utils/
│   │
│   ├── App.jsx
│   └── main.jsx
│
├── package.json
└── vite.config.js

## 3. Backend Structure

backend/
│
├── config/
│   ├── settings.py
│   ├── urls.py
│   ├── asgi.py
│   └── wsgi.py
│
├── apps/
│   ├── accounts/
│   ├── jobs/
│   ├── applications/
│   └── profiles/
│
├── manage.py
└── requirements.txt

## 4. Purpose of Main Folders

- components: Reusable UI components.
- pages: Application pages.
- layouts: Common page layouts.
- services: API communication.
- hooks: Custom React hooks.
- context: Global state management.
- accounts: User authentication.
- jobs: Job posting management.
- applications: Job applications.
- profiles: User profile management.

## 5. Development Approach

Frontend and backend will be developed separately.

React will handle the user interface.

Django REST Framework will handle
business logic and API requests.

PostgreSQL will store application data.

## 6. Folder Responsibilities

### Frontend Responsibilities

- public: Static public files.
- assets: Images, icons and styles.
- components: Reusable UI elements.
- pages: Home, Login, Register, Job List and Dashboard pages.
- layouts: Shared page layouts.
- services: Backend API integration.
- hooks: Reusable custom hooks.
- context: Authentication and global state.

### Backend Responsibilities

- config: Django project configuration.
- accounts: Registration, login and authentication.
- jobs: Job creation, update, delete and search.
- applications: Job application processing.
- profiles: Job seeker and employer profiles.

## 7. Code Organization Principles

- Keep code modular and reusable.
- Separate frontend and backend.
- Follow clear naming conventions.
- Avoid unnecessary code duplication.
- Keep business logic organized.