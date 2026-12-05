# JobPortal - API Design

## 1. API Overview

The backend will use Django REST Framework
to provide RESTful APIs.

Frontend and backend will communicate using JSON.

## 2. Base API URL

/api/

## 3. Authentication APIs

| Method | Endpoint | Description |
|---|---|---|
| POST | /api/auth/register/ | User Registration |
| POST | /api/auth/login/ | User Login |
| POST | /api/auth/token/refresh/ | Refresh JWT Token |

## 4. User APIs

| Method | Endpoint | Description |
|---|---|---|
| GET | /api/users/me/ | Get Current User |
| PUT | /api/users/me/ | Update User Profile |

## 5. Job APIs

| Method | Endpoint | Description |
|---|---|---|
| GET | /api/jobs/ | Get All Jobs |
| GET | /api/jobs/{id}/ | Get Job Details |
| POST | /api/jobs/ | Create Job |
| PUT | /api/jobs/{id}/ | Update Job |
| DELETE | /api/jobs/{id}/ | Delete Job |

## 6. Application APIs

| Method | Endpoint | Description |
|---|---|---|
| POST | /api/applications/ | Apply for a Job |
| GET | /api/applications/ | Get Applications |
| GET | /api/applications/{id}/ | Get Application Details |
| PATCH | /api/applications/{id}/status/ | Update Application Status |

## 7. HTTP Status Codes

- 200: OK
- 201: Created
- 400: Bad Request
- 401: Unauthorized
- 403: Forbidden
- 404: Not Found
- 500: Internal Server Error

## 8. Authentication

JWT (JSON Web Token) will be used
for secure user authentication.

## 9. API Response Format

Successful Response:

{
  "success": true,
  "message": "Request successful",
  "data": {}
}

Error Response:

{
  "success": false,
  "message": "Something went wrong",
  "errors": {}
}

## 10. Authentication Flow

1. User submits login credentials from React frontend.
2. React sends credentials to Django login API.
3. Django verifies the user credentials.
4. Django generates JWT access and refresh tokens.
5. Frontend stores the tokens securely.
6. Frontend sends the access token with protected API requests.
7. Django validates the token before allowing access.

### Authentication Diagram

```text
       USER
         |
         v
    REACT FRONTEND
         |
         v
    LOGIN API REQUEST
         |
         v
    DJANGO BACKEND
         |
         v
    VERIFY CREDENTIALS
         |
         v
    GENERATE JWT TOKENS
         |
         v
    AUTHENTICATED USER