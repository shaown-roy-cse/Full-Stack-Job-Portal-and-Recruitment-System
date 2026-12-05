# JobPortal - Database Design

## 1. Database Overview

The project will use PostgreSQL as its primary database.

## 2. Main Database Tables

### 1. Users
Stores user authentication information.

Fields:
- id (Primary Key)
- username
- email
- password
- role
- date_joined

### 2. JobSeekers
Stores job seeker profile information.

Fields:
- id (Primary Key)
- user_id (Foreign Key)
- full_name
- phone
- address
- skills
- resume

### 3. Employers
Stores employer information.

Fields:
- id (Primary Key)
- user_id (Foreign Key)
- company_name
- company_description
- company_website
- company_address

### 4. Jobs
Stores job postings.

Fields:
- id (Primary Key)
- employer_id (Foreign Key)
- title
- description
- location
- salary
- job_type
- deadline
- created_at

### 5. Applications
Stores job application information.

Fields:
- id (Primary Key)
- job_id (Foreign Key)
- job_seeker_id (Foreign Key)
- resume
- cover_letter
- status
- applied_at

## 3. Database Relationships

- One User can have one JobSeeker profile.
- One User can have one Employer profile.
- One Employer can post many Jobs.
- One Job can receive many Applications.
- One JobSeeker can submit many Applications.

## 4. Primary Keys

Every main table will have a unique Primary Key.

## 5. Foreign Keys

Foreign Keys will maintain relationships between database tables.

## 6. Database Technology

PostgreSQL will be used for relational data storage.

## 7. Entity Relationship Diagram (ERD)

```text
          USERS
            |
      +-----+-----+
      |           |
      v           v
  JOBSEEKERS   EMPLOYERS
      |           |
      |           v
      |          JOBS
      |           |
      +-----+-----+
            |
            v
       APPLICATIONS