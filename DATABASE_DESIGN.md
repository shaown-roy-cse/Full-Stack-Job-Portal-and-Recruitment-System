
# Job Portal & Recruitment System - Database Design

## 1. Database Overview

Database: PostgreSQL

The database will manage users, job seeker profiles, recruiters, companies, jobs, applications and notifications.

## 2. Database Tables

### 1. Users

Stores authentication and account information.

| Field | Type | Constraint |
|---|---|---|
| id | BIGINT | Primary Key |
| username | VARCHAR(150) | Unique |
| email | VARCHAR(254) | Unique |
| password | VARCHAR(128) | Required |
| role | VARCHAR(20) | Required |
| is_active | BOOLEAN | Default True |
| date_joined | TIMESTAMP | Required |

Roles:
- job_seeker
- recruiter
- admin

### 2. JobSeekerProfiles

Stores job seeker profile information.

| Field | Type | Constraint |
|---|---|---|
| id | BIGINT | Primary Key |
| user_id | BIGINT | Foreign Key, Unique |
| full_name | VARCHAR(150) | Required |
| phone | VARCHAR(20) | Optional |
| address | TEXT | Optional |
| skills | TEXT | Optional |
| resume | VARCHAR(255) | Optional |
| created_at | TIMESTAMP | Required |

### 3. Companies

Stores company information.

| Field | Type | Constraint |
|---|---|---|
| id | BIGINT | Primary Key |
| name | VARCHAR(200) | Required |
| description | TEXT | Optional |
| website | URL | Optional |
| address | TEXT | Optional |
| created_at | TIMESTAMP | Required |

### 4. RecruiterProfiles

Stores recruiter profile information.

| Field | Type | Constraint |
|---|---|---|
| id | BIGINT | Primary Key |
| user_id | BIGINT | Foreign Key, Unique |
| company_id | BIGINT | Foreign Key |
| full_name | VARCHAR(150) | Required |
| phone | VARCHAR(20) | Optional |
| created_at | TIMESTAMP | Required |

### 5. Jobs

Stores job posting information.

| Field | Type | Constraint |
|---|---|---|
| id | BIGINT | Primary Key |
| recruiter_id | BIGINT | Foreign Key |
| company_id | BIGINT | Foreign Key |
| title | VARCHAR(200) | Required |
| description | TEXT | Required |
| requirements | TEXT | Optional |
| location | VARCHAR(200) | Required |
| salary | VARCHAR(100) | Optional |
| job_type | VARCHAR(50) | Required |
| deadline | DATE | Required |
| is_active | BOOLEAN | Default True |
| created_at | TIMESTAMP | Required |

### 6. Applications

Stores job application information.

| Field | Type | Constraint |
|---|---|---|
| id | BIGINT | Primary Key |
| job_id | BIGINT | Foreign Key |
| job_seeker_id | BIGINT | Foreign Key |
| resume | VARCHAR(255) | Required |
| cover_letter | TEXT | Optional |
| status | VARCHAR(30) | Default Pending |
| applied_at | TIMESTAMP | Required |

Application Status:
- Pending
- Reviewed
- Shortlisted
- Rejected
- Accepted

Constraint:
- A job seeker can apply only once for the same job.
- Unique constraint on (job_id, job_seeker_id).

### 7. Notifications

Stores notifications for users.

| Field | Type | Constraint |
|---|---|---|
| id | BIGINT | Primary Key |
| user_id | BIGINT | Foreign Key |
| message | TEXT | Required |
| is_read | BOOLEAN | Default False |
| created_at | TIMESTAMP | Required |

## 3. Database Relationships

1. One User has one JobSeekerProfile.
2. One User has one RecruiterProfile.
3. One Company can have many Recruiters.
4. One Recruiter can create many Jobs.
5. One Company can have many Jobs.
6. One Job can receive many Applications.
7. One JobSeeker can submit many Applications.
8. One User can receive many Notifications.

## 4. Primary Keys

Every table has a unique Primary Key named id.

## 5. Foreign Keys

- JobSeekerProfiles.user_id -> Users.id
- RecruiterProfiles.user_id -> Users.id
- RecruiterProfiles.company_id -> Companies.id
- Jobs.recruiter_id -> RecruiterProfiles.id
- Jobs.company_id -> Companies.id
- Applications.job_id -> Jobs.id
- Applications.job_seeker_id -> JobSeekerProfiles.id
- Notifications.user_id -> Users.id

## 6. Database Constraints

- Username must be unique.
- Email must be unique.
- Each user can have only one job seeker profile or recruiter profile, according to their role.
- Each application must reference an existing job and job seeker.
- A job seeker cannot apply twice for the same job.
- Foreign keys maintain database relationships.

## 7. Database Technology

PostgreSQL will be used as the primary relational database.

## 8. Entity Relationship Diagram

```text
                 USERS
                   |
          +--------+--------+
          |                 |
          v                 v
   JOBSEEKER PROFILES  RECRUITER PROFILES
          |                 |
          |                 +------ COMPANIES
          |                 |           |
          |                 v           |
          |                JOBS <-------+
          |                 |
          +-----------------+
                   |
                   v
              APPLICATIONS

                 USERS
                   |
                   v
             NOTIFICATIONS
```

## 9. Project Status

- Database Technology: Confirmed
- Database Tables: Confirmed
- Primary Keys: Planned
- Foreign Keys: Planned
- Relationships: Planned
- Database ER Diagram: Designed
- Django Models: Pending
- PostgreSQL Configuration: Pending
