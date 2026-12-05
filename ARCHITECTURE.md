# JobPortal - System Architecture

## 1. Project Overview

JobPortal is a full-stack job portal platform.
It connects job seekers with employers.

## 2. Technology Stack

### Frontend
- React.js
- JavaScript
- HTML
- CSS
- Tailwind CSS

### Backend
- Python
- Django
- Django REST Framework

### Database
- PostgreSQL

### Authentication
- JWT Authentication

## 3. System Architecture

The system follows a Client-Server Architecture.

1. User interacts with the React frontend.
2. React sends API requests to Django REST Framework.
3. Django processes business logic.
4. Django communicates with PostgreSQL.
5. The backend returns JSON responses.
6. React displays the results to users.

## 4. Main User Roles

- Job Seeker
- Employer
- Admin

## 5. Main Modules

- User Authentication
- User Profile Management
- Job Management
- Job Application Management
- Job Search
- Admin Dashboard

## 6. Database

PostgreSQL will store:

- User Information
- Job Information
- Job Applications
- User Profiles

## 7. API Communication

Frontend and backend will communicate through REST APIs using JSON.

## 8. Security

- JWT Authentication
- Role-Based Access Control
- Password Hashing
- API Permissions

## 9. Architecture Diagram

```text
          JOB SEEKER / EMPLOYER / ADMIN
                       |
                       v
                REACT FRONTEND
                       |
                       v
                 REST API (HTTP)
                       |
                       v
              DJANGO REST FRAMEWORK
                       |
                       v
                 BUSINESS LOGIC
                       |
                       v
                POSTGRESQL DATABASE