
# DATABASE ER DIAGRAM
## Job Portal & Recruitment System

## 1. User

- id (PK)
- username
- email (UNIQUE)
- password
- role (Job Seeker / Recruiter / Admin)
- created_at

## 2. JobSeekerProfile

- id (PK)
- user_id (FK → User.id, UNIQUE)
- full_name
- phone
- address
- created_at

## 3. Company

- id (PK)
- recruiter_id (FK → User.id)
- name
- description
- website
- address
- created_at

## 4. Job

- id (PK)
- company_id (FK → Company.id)
- title
- location
- description
- requirements
- salary
- job_type
- application_deadline
- created_at

## 5. Resume

- id (PK)
- user_id (FK → User.id)
- file
- uploaded_at

## 6. JobApplication

- id (PK)
- job_id (FK → Job.id)
- applicant_id (FK → User.id)
- resume_id (FK → Resume.id)
- status
- applied_at

Constraint:
- UNIQUE(job_id, applicant_id)

## 7. Notification

- id (PK)
- user_id (FK → User.id)
- message
- is_read
- created_at

## 8. Entity Relationships

- User 1 : 1 JobSeekerProfile
- User 1 : N Company
- Company 1 : N Job
- User 1 : N Resume
- User 1 : N JobApplication
- Job 1 : N JobApplication
- Resume 1 : N JobApplication
- User 1 : N Notification

## 9. Database Constraints

- Email must be unique.
- Each Job Seeker has one profile.
- A Job Seeker can apply only once per job.
- Each Job belongs to a Company.
- Each Company belongs to a Recruiter.
- Application status must follow predefined choices.
- Only Job Seeker users can submit applications.
