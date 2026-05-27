# API Documentation

## Base URL
```
http://localhost:4000/api
```

## Authentication

Most endpoints require JWT authentication. Include the token in the Authorization header:
```
Authorization: Bearer <token>
```

---

## Auth Endpoints

### POST /api/auth/register

Register a new user.

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "securepassword123",
  "name": "John Doe"
}
```

**Response (201 Created):**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "user_id": 1,
    "email": "user@example.com",
    "name": "John Doe"
  }
}
```

**Error Responses:**
- `400 Bad Request`: Missing required fields
- `409 Conflict`: Email already registered
- `500 Internal Server Error`: Server error

---

### POST /api/auth/login

Login with email and password.

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "securepassword123"
}
```

**Response (200 OK):**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "user_id": 1,
    "email": "user@example.com",
    "name": "John Doe"
  }
}
```

**Error Responses:**
- `400 Bad Request`: Missing email or password
- `401 Unauthorized`: Invalid email or password
- `500 Internal Server Error`: Server error

---

### GET /api/auth/check-email

Check if an email is already registered.

**Query Parameters:**
- `email` (required): Email address to check

**Example:**
```
GET /api/auth/check-email?email=user@example.com
```

**Response (200 OK):**
```json
{
  "exists": true
}
```

**Error Responses:**
- `400 Bad Request`: Missing email query parameter
- `500 Internal Server Error`: Server error

---

## User Endpoints

### GET /api/users/me

Get the current authenticated user's profile.

**Headers:**
```
Authorization: Bearer <token>
```

**Response (200 OK):**
```json
{
  "user_id": 1,
  "email": "user@example.com",
  "name": "John Doe",
  "created_at": "2026-02-19T10:00:00.000Z"
}
```

**Error Responses:**
- `401 Unauthorized`: Missing or invalid token
- `404 Not Found`: User not found
- `500 Internal Server Error`: Server error

---

## Subject Endpoints

All subject endpoints require JWT authentication. Subjects are scoped to the authenticated user.

### GET /api/subjects

Get all subjects for the authenticated user.

**Headers:**
```
Authorization: Bearer <token>
```

**Response (200 OK):**
```json
[
  {
    "subject_id": 1,
    "user_id": 1,
    "subject_name": "Mathematics",
    "learning_goal": "Master calculus",
    "learning_style": "visual",
    "created_at": "2026-02-19T10:00:00.000Z"
  },
  {
    "subject_id": 2,
    "user_id": 1,
    "subject_name": "Physics",
    "learning_goal": "Understand quantum mechanics",
    "learning_style": "auditory",
    "created_at": "2026-02-19T11:00:00.000Z"
  }
]
```

**Error Responses:**
- `401 Unauthorized`: Missing or invalid token
- `500 Internal Server Error`: Server error

---

### POST /api/subjects

Create a new subject.

**Headers:**
```
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "subject_name": "Mathematics",
  "learning_goal": "Master calculus",
  "learning_style": "visual"
}
```

**Response (201 Created):**
```json
{
  "subject_id": 1,
  "user_id": 1,
  "subject_name": "Mathematics",
  "learning_goal": "Master calculus",
  "learning_style": "visual",
  "created_at": "2026-02-19T10:00:00.000Z"
}
```

**Error Responses:**
- `400 Bad Request`: Missing required fields
- `401 Unauthorized`: Missing or invalid token
- `500 Internal Server Error`: Server error

---

### PUT /api/subjects/:id

Update an existing subject. Only the authenticated user can update their own subjects.

**Headers:**
```
Authorization: Bearer <token>
```

**URL Parameters:**
- `id` (required): Subject ID

**Request Body:**
```json
{
  "subject_name": "Advanced Mathematics",
  "learning_goal": "Master differential equations",
  "learning_style": "kinesthetic"
}
```

**Note:** All fields are optional. Only include fields you want to update.

**Response (200 OK):**
```json
{
  "subject_id": 1,
  "user_id": 1,
  "subject_name": "Advanced Mathematics",
  "learning_goal": "Master differential equations",
  "learning_style": "kinesthetic",
  "created_at": "2026-02-19T10:00:00.000Z"
}
```

**Error Responses:**
- `400 Bad Request`: Invalid subject ID
- `401 Unauthorized`: Missing or invalid token
- `404 Not Found`: Subject not found or not owned by user
- `500 Internal Server Error`: Server error

---

### DELETE /api/subjects/:id

Delete a subject. Only the authenticated user can delete their own subjects.

**Headers:**
```
Authorization: Bearer <token>
```

**URL Parameters:**
- `id` (required): Subject ID

**Response (204 No Content):**
No response body.

**Error Responses:**
- `400 Bad Request`: Invalid subject ID
- `401 Unauthorized`: Missing or invalid token
- `404 Not Found`: Subject not found or not owned by user
- `500 Internal Server Error`: Server error

---

## Error Response Format

All error responses follow this format:

```json
{
  "error": "Error message description"
}
```

---

## Database Schema

### users
- `user_id` (BIGSERIAL PRIMARY KEY)
- `email` (VARCHAR UNIQUE NOT NULL)
- `password_hash` (VARCHAR NOT NULL)
- `name` (VARCHAR NOT NULL)
- `created_at` (TIMESTAMP DEFAULT NOW())

### subjects
- `subject_id` (BIGSERIAL PRIMARY KEY)
- `user_id` (BIGINT NOT NULL REFERENCES users(user_id) ON DELETE CASCADE)
- `subject_name` (VARCHAR NOT NULL)
- `learning_goal` (VARCHAR NOT NULL)
- `learning_style` (VARCHAR NOT NULL)
- `created_at` (TIMESTAMP DEFAULT NOW())
