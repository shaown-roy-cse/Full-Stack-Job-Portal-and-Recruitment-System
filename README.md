# 💼 JobPortal – Full-Stack Job Portal & Recruitment System

A full-stack job portal and recruitment management platform designed to connect job seekers with employers. The system allows candidates to explore job opportunities, submit applications, upload resumes, and track their application status, while employers can manage job postings, review applicants, shortlist candidates, and schedule interviews.

## 🚀 Project Overview

JobPortal is a web-based recruitment platform that simplifies the hiring process through a centralized system with role-based access control.

The platform provides separate dashboards for Job Seekers and Employers to manage their recruitment activities efficiently.

## ✨ Key Features

### 👨‍💻 Job Seeker
- User registration and secure login.
- Browse and search available jobs.
- View detailed job descriptions.
- Apply for jobs.
- Upload and manage resumes.
- Track application status.
- View upcoming interviews.
- Receive notifications.

### 🏢 Employer
- Employer registration and authentication.
- Employer dashboard.
- Create and manage job postings.
- Manage job applicants.
- Review candidate applications.
- Shortlist qualified candidates.
- Schedule and manage interviews.
- View recruitment analytics.
- Receive notifications.

### 🔐 Authentication & Security
- JWT-based authentication.
- Role-based access control (RBAC).
- Protected API endpoints.
- Secure resume management.
- Separate permissions for Job Seekers and Employers.

## 🛠️ Technology Stack

| Category | Technologies |
|---|---|
| Frontend | React.js / Next.js |
| Styling | Tailwind CSS |
| Backend | Python, Django |
| API | Django REST Framework |
| Database | PostgreSQL |
| Authentication | JWT |
| Version Control | Git & GitHub |

## 📂 Project Structure

```text
JobPortal/
│
├── backend/
│   ├── accounts/
│   ├── jobs/
│   ├── applications/
│   ├── config/
│   ├── manage.py
│   └── requirements.txt
│
├── frontend/
│   ├── app/
│   ├── components/
│   ├── public/
│   └── package.json
│
├── PROJECT_MASTER_PLAN.md
├── ARCHITECTURE.md
├── DATABASE_DESIGN.md
└── README.md
```

## ⚙️ Installation & Setup

### 1. Clone the Repository

```bash
git clone https://github.com/shaown-roy-cse/Full-Stack-Job-Portal-and-Recruitment-System.git
```

```bash
cd Full-Stack-Job-Portal-and-Recruitment-System
```

### 2. Backend Setup

```bash
cd backend
```

Create a virtual environment:

```bash
python -m venv venv
```

Activate the virtual environment (Windows):

```powershell
venv\Scripts\Activate.ps1
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Configure your PostgreSQL database and environment variables.

Run migrations:

```bash
python manage.py migrate
```

Start the Django development server:

```bash
python manage.py runserver
```

Backend API:

```text
http://127.0.0.1:8000/
```

### 3. Frontend Setup

Open a new terminal:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

## 🎯 User Roles

| Role | Permissions |
|---|---|
| Job Seeker | Browse jobs, apply, upload resumes and track applications |
| Employer | Post jobs, manage applicants, shortlist and schedule interviews |
| Admin | Manage users and oversee the platform |

## 🔮 Future Improvements

- Advanced job search and filtering.
- Email notification integration.
- Real-time messaging.
- Improved recruitment analytics.
- Online interview integration.
- Enhanced candidate matching.

## 👨‍💻 Developer

**Dhrubo Jyoti Roy Shaown**

B.Sc. in Computer Science & Engineering

- GitHub: [shaown-roy-cse](https://github.com/shaown-roy-cse)
- LinkedIn: [Connect with me](https://www.linkedin.com/in/dhrubo-jyoti-roy-shaown-2357a5218/)

---

⭐ If you find this project useful, consider giving it a star!

**Built with ❤️ using Django, React, and PostgreSQL.**
