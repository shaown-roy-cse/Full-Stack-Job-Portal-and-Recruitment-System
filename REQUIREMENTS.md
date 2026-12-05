
# JOB PORTAL & RECRUITMENT SYSTEM
# SOFTWARE REQUIREMENTS SPECIFICATION

## 1. Introduction

This project is a full-stack web-based Job Portal and Recruitment System.

The platform connects job seekers with recruiters and companies.

Job seekers can search and apply for jobs online.

Recruiters can publish job vacancies and manage applications.

Administrators can manage the entire platform.

## 2. Project Goals

- Build a professional job portal.
- Connect job seekers and recruiters.
- Simplify online job applications.
- Help recruiters manage recruitment.
- Provide a secure and responsive platform.

## 3. User Types

### 3.1 Job Seeker

A job seeker can:

- Create an account.
- Log in and log out.
- Manage personal profile.
- Upload and update resume.
- Browse available jobs.
- Search jobs by keyword.
- Filter jobs by location.
- Filter jobs by category.
- View job details.
- Apply for jobs.
- View application history.
- Track application status.

### 3.2 Recruiter

A recruiter can:

- Create an account.
- Log in and log out.
- Create company profile.
- Update company information.
- Create job vacancies.
- Edit job vacancies.
- Delete their own job posts.
- View applicants.
- View applicant resumes.
- Shortlist applicants.
- Reject applications.
- Update application status.

### 3.3 Administrator

An administrator can:

- Access admin dashboard.
- Manage all users.
- Manage recruiters.
- Manage job seekers.
- View all job posts.
- Remove inappropriate job posts.
- Monitor applications.
- Manage platform activities.

## 4. Functional Requirements

### FR-01: Authentication

- User registration.
- User login.
- User logout.
- JWT access and refresh tokens.
- Password hashing.
- Role-based authorization.

### FR-02: User Profile

- Create profile.
- Update profile.
- Upload profile image.
- Add skills.
- Add education.
- Add experience.

### FR-03: Company Management

- Create company profile.
- Update company profile.
- Upload company logo.
- View company details.

### FR-04: Job Management

- Create job.
- Update job.
- Delete job.
- Publish job.
- Close job.
- View job details.

### FR-05: Job Search

- Search by job title.
- Filter by location.
- Filter by category.
- Filter by employment type.
- Filter by experience level.
- Pagination.

### FR-06: Job Application

- Apply for a job.
- Upload resume.
- Submit cover letter.
- Prevent duplicate applications.
- View application history.

### FR-07: Application Management

- View applicants.
- Shortlist applicants.
- Reject applicants.
- Update application status.

### FR-08: Dashboard

Job Seeker Dashboard:
- Profile overview.
- Applied jobs.
- Application status.

Recruiter Dashboard:
- Total job posts.
- Active jobs.
- Total applicants.
- Application management.

Admin Dashboard:
- Total users.
- Total recruiters.
- Total job posts.
- Total applications.

## 5. Non-Functional Requirements

### Security
- Secure authentication.
- Password hashing.
- Role-based permissions.
- Input validation.
- Protection of private user data.

### Performance
- Efficient database queries.
- API pagination.
- Optimized frontend.

### Usability
- Beginner-friendly interface.
- Responsive design.
- Easy navigation.

### Reliability
- Proper error handling.
- API validation.
- Testing of important features.

## 6. Technology Stack

Backend:
Python, Django, Django REST Framework

Frontend:
React.js, JavaScript

Database:
PostgreSQL

Authentication:
JWT

Styling:
Tailwind CSS

Tools:
VS Code, Git, GitHub, Postman

Deployment:
Render, Vercel

## 7. Project Scope

Included:
- Job seeker management.
- Recruiter management.
- Job posting.
- Job searching.
- Online applications.
- Resume uploads.
- Application tracking.
- Admin management.

Future Enhancements:
- Email notifications.
- Real-time notifications.
- AI-powered job recommendations.
- Advanced analytics.

## 8. Project Completion Criteria

The project will be considered complete when:

- All three user roles work correctly.
- Users can register and authenticate.
- Recruiters can manage job posts.
- Job seekers can apply for jobs.
- Application statuses can be tracked.
- Admin can manage the platform.
- Frontend and backend are integrated.
- Main features are tested.
- The application is deployed online.
