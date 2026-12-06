
# Job Portal & Recruitment System - System Architecture

## 1. Project Overview

Job Portal & Recruitment System is a professional full-stack web application.

It connects job seekers with recruiters and allows administrators to manage the entire platform.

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
- Role-Based Access Control (RBAC)

### Deployment
- Frontend: Vercel
- Backend: Render

### Development Tools
- VS Code
- Git
- GitHub
- Postman

## 3. System Architecture

The system follows a Client-Server Architecture.

1. Users interact with the React frontend.
2. React sends HTTP requests to Django REST Framework APIs.
3. Django processes business logic and validates requests.
4. Django communicates with PostgreSQL.
5. The backend returns JSON responses.
6. React displays the results to users.

## 4. User Roles

### Job Seeker
- Manage personal profile.
- Upload resume.
- Browse and search jobs.
- Apply for jobs.
- Track application status.

### Recruiter
- Manage company profile.
- Create, update and delete job posts.
- View applicants.
- Manage applications.

### Administrator
- Manage users and recruiters.
- Manage job posts.
- Monitor applications.
- Manage platform content.

## 5. Backend Application Modules

The Django backend will contain the following applications:

### accounts
- User registration and login.
- Custom User Model.
- User roles and permissions.
- Profile management.

### companies
- Company profile management.
- Recruiter-company relationship.

### jobs
- Create, update and delete jobs.
- Job listing.
- Search and filtering.

### applications
- Job applications.
- Resume upload.
- Application status management.

### notifications
- User notifications.
- Application-related notifications.

## 6. Database Design Overview

PostgreSQL will store:

- Users
- User Profiles
- Companies
- Jobs
- Applications
- Resumes
- Notifications

## 7. API Communication

Frontend and backend will communicate through REST APIs.

- HTTP methods: GET, POST, PUT, PATCH, DELETE.
- Data format: JSON.
- Authentication: JWT.
- Authorization: Role-Based Permissions.

## 8. Security

- JWT Authentication.
- Password Hashing.
- Role-Based Access Control.
- API Permissions.
- Input Validation.
- Secure Resume Upload.
- Environment Variables for Sensitive Information.

## 9. Frontend Architecture

The React frontend will contain:

- Public Pages
- Authentication Pages
- Job Seeker Dashboard
- Recruiter Dashboard
- Admin Dashboard
- Reusable Components
- Protected Routes
- API Services

## 10. Deployment Architecture

- Frontend will be deployed using Vercel.
- Backend will be deployed using Render.
- PostgreSQL will be used as the production database.
- GitHub will manage source code and version control.

## 11. Architecture Diagram

```text
        JOB SEEKER / RECRUITER / ADMIN
                       |
                       v
                REACT FRONTEND
                       |
                       v
                  REST APIs
                       |
                       v
             DJANGO REST FRAMEWORK
                       |
                       v
                 BUSINESS LOGIC
                       |
          +------------+------------+
          |            |            |
          v            v            v
       ACCOUNTS      COMPANIES     JOBS
          |            |            |
          +------------+------------+
                       |
                       v
                 APPLICATIONS
                       |
                       v
                 NOTIFICATIONS
                       |
                       v
                POSTGRESQL DATABASE
```

## 12. Project Status

- Project Planning: Confirmed
- Technology Stack: Confirmed
- User Roles: Confirmed
- System Architecture: Confirmed
- Backend Modules: Planned
- Database Design: Pending
- UI/UX Design: Pending
