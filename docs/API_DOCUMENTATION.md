# OCAI Awards 2026 – REST API Documentation

Base URL (local development): `http://localhost:5000/api`

All responses follow a consistent JSON envelope:

```json
{
  "success": true,
  "message": "Descriptive status message",
  "data": {}
}
```

Paginated endpoints also include:

```json
{
  "pagination": {
    "currentPage": 1,
    "totalPages": 3,
    "totalRecords": 25,
    "limit": 10
  }
}
```

Error responses use:

```json
{
  "success": false,
  "message": "Human-readable error message",
  "errors": [
    { "field": "email", "message": "Please provide a valid email address" }
  ]
}
```

---

## 1. Authentication APIs

### 1.1 Register Customer

- **Method:** `POST`
- **Endpoint:** `/api/auth/register`
- **Purpose:** Register a new customer account (role is always forced to `customer`).
- **Authentication:** Public
- **Headers:** `Content-Type: application/json`
- **Request Body:**

```json
{
  "name": "Aarav Mehta",
  "email": "aarav.mehta@example.com",
  "mobile": "+1-555-0101",
  "password": "Password123",
  "confirmPassword": "Password123"
}
```

- **Success Response (`201 Created`):**

```json
{
  "success": true,
  "message": "Account registered successfully",
  "data": {
    "user": {
      "_id": "67a0...",
      "name": "Aarav Mehta",
      "email": "aarav.mehta@example.com",
      "mobile": "+1-555-0101",
      "role": "customer",
      "createdAt": "2026-02-01T09:00:00.000Z"
    },
    "token": "<jwt-token>"
  }
}
```

- **Error Responses:** `400 Bad Request` (validation error), `409 Conflict` (duplicate email).

---

### 1.2 Login

- **Method:** `POST`
- **Endpoint:** `/api/auth/login`
- **Purpose:** Authenticate customer or administrator and return JWT token.
- **Authentication:** Public
- **Headers:** `Content-Type: application/json`
- **Request Body:**

```json
{
  "email": "aarav.mehta@example.com",
  "password": "Password123"
}
```

- **Success Response (`200 OK`):**

```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {
      "_id": "67a0...",
      "name": "Aarav Mehta",
      "email": "aarav.mehta@example.com",
      "mobile": "+1-555-0101",
      "role": "customer"
    },
    "token": "<jwt-token>"
  }
}
```

- **Error Responses:** `400 Bad Request`, `401 Unauthorized` (invalid email or password).

---

### 1.3 Get Current Authenticated User

- **Method:** `GET`
- **Endpoint:** `/api/auth/me`
- **Purpose:** Return the currently authenticated user's profile.
- **Authentication:** Required (`Bearer <token>`)
- **Headers:** `Authorization: Bearer <token>`
- **Success Response (`200 OK`):**

```json
{
  "success": true,
  "message": "User profile fetched successfully",
  "data": {
    "_id": "67a0...",
    "name": "Aarav Mehta",
    "email": "aarav.mehta@example.com",
    "mobile": "+1-555-0101",
    "role": "customer"
  }
}
```

- **Error Responses:** `401 Unauthorized`.

---

## 2. Award APIs

### 2.1 Fetch Award Categories

- **Method:** `GET`
- **Endpoint:** `/api/awards`
- **Purpose:** Retrieve award categories with server-side search, status filtering, and pagination.
- **Authentication:** Public
- **Query Parameters:**
  - `page` (number, default `1`)
  - `limit` (number, default `10`, max `100`)
  - `search` (string, matches title, description, or eligibilityCriteria)
  - `isActive` (`true` | `false`)
- **Success Response (`200 OK`):**

```json
{
  "success": true,
  "message": "Awards fetched successfully",
  "data": [
    {
      "_id": "67a1...",
      "title": "Emerging Digital Innovator Award",
      "description": "Recognizes individuals building impactful software...",
      "eligibilityCriteria": "Open to innovators aged 8 and above...",
      "isActive": true
    }
  ],
  "pagination": {
    "currentPage": 1,
    "totalPages": 1,
    "totalRecords": 5,
    "limit": 10
  }
}
```

---

### 2.2 Get Single Award Category

- **Method:** `GET`
- **Endpoint:** `/api/awards/:id`
- **Purpose:** Retrieve detailed award category information.
- **Authentication:** Public
- **Success Response (`200 OK`):** Single award object in `data`.
- **Error Responses:** `400 Bad Request` (invalid ID), `404 Not Found`.

---

## 3. Customer Nomination APIs

### 3.1 Submit Nomination

- **Method:** `POST`
- **Endpoint:** `/api/nominations`
- **Purpose:** Submit a nomination while enforcing all backend business rules (max 2 distinct categories per user, duplicate category prevention, active award check, guardian details for age `8-17`, and atomic unique `OCAI-2026-XXXXX` ID generation).
- **Authentication:** Required (`Bearer <token>`)
- **Headers:** `Authorization: Bearer <token>`, `Content-Type: application/json`
- **Request Body (`18+`):**

```json
{
  "nominationType": "self",
  "nomineeName": "Aarav Mehta",
  "awardId": "67a1...",
  "ageGroup": "18+",
  "mobile": "+1-555-0101",
  "email": "aarav.mehta@example.com",
  "socialMediaUrl": "https://linkedin.com/in/aarav-mehta-demo",
  "biography": "Built an open-source accessibility browser toolkit used by over 4,000 students."
}
```

- **Request Body (`8-17` with mandatory Guardian Details):**

```json
{
  "nominationType": "someone_else",
  "nomineeName": "Maya Mehta",
  "awardId": "67a2...",
  "ageGroup": "8-17",
  "mobile": "+1-555-0111",
  "email": "maya.mehta.youth@example.com",
  "socialMediaUrl": "https://github.com/maya-mehta-stem-demo",
  "biography": "Designed a low-cost Arduino soil-moisture sensor network for community gardens.",
  "guardianDetails": {
    "name": "Aarav Mehta",
    "relationship": "Older Brother / Legal Guardian",
    "mobile": "+1-555-0101",
    "email": "aarav.mehta@example.com"
  }
}
```

- **Success Response (`201 Created`):**

```json
{
  "success": true,
  "message": "Nomination submitted successfully",
  "data": {
    "_id": "67b1...",
    "nominationId": "OCAI-2026-00007",
    "status": "Pending",
    "nomineeName": "Aarav Mehta"
  }
}
```

- **Error Responses:**
  - `400 Bad Request` (field validation error)
  - `401 Unauthorized`
  - `404 Not Found` (award does not exist)
  - `409 Conflict` (duplicate nomination by same user in same award category)
  - `422 Unprocessable Entity` (maximum 2 distinct award categories exceeded, inactive award, or incomplete guardian details)

---

### 3.2 Fetch My Nominations

- **Method:** `GET`
- **Endpoint:** `/api/nominations/me`
- **Purpose:** Retrieve only the authenticated user's nominations with server-side search, filtering, and pagination.
- **Authentication:** Required (`Bearer <token>`)
- **Query Parameters:** `page`, `limit`, `search`, `status` (`Pending` | `Accepted` | `Rejected`), `awardId`
- **Success Response (`200 OK`):** Paginated list of user's nominations.

---

### 3.3 Customer Dashboard Summary

- **Method:** `GET`
- **Endpoint:** `/api/nominations/dashboard`
- **Purpose:** Fetch aggregated nomination counts, distinct category quota usage, and recent 5 nominations for the logged-in customer.
- **Authentication:** Required (`Bearer <token>`)
- **Success Response (`200 OK`):** `{ stats: { totalNominations, pendingNominations, acceptedNominations, rejectedNominations, categoriesUsed, maxCategories, remainingCategories, nominatedAwardIds }, recentNominations }`.

---

### 3.4 Get Single Customer Nomination

- **Method:** `GET`
- **Endpoint:** `/api/nominations/:id`
- **Purpose:** Fetch details of a single nomination owned by the authenticated user.
- **Authentication:** Required (`Bearer <token>`)
- **Error Responses:** `404 Not Found` if missing or owned by another user.

---

## 4. Admin APIs (Requires `role === "admin"`)

All endpoints under `/api/admin/*` require `Authorization: Bearer <admin-token>` and return `403 Forbidden` for customer tokens.

### 4.1 Admin Dashboard Statistics

- **Method:** `GET`
- **Endpoint:** `/api/admin/dashboard`
- **Purpose:** Real-time MongoDB aggregations for total users, total/pending/accepted/rejected nominations, active/total awards, and recent nominations.

### 4.2 List All Nominations

- **Method:** `GET`
- **Endpoint:** `/api/admin/nominations`
- **Query Parameters:** `page`, `limit`, `search` (nominationId/nomineeName/email), `status`, `awardId`, `startDate`, `endDate`.

### 4.3 Get Nomination Details

- **Method:** `GET`
- **Endpoint:** `/api/admin/nominations/:id`
- **Purpose:** Full nominee, guardian, award, submitter, and review details.

### 4.4 Accept or Reject Nomination

- **Method:** `PATCH`
- **Endpoint:** `/api/admin/nominations/:id/status`
- **Request Body:**

```json
{
  "status": "Accepted",
  "adminRemarks": "Verified open-source project impact and community adoption."
}
```

- **Error Responses:** `400 Bad Request`, `404 Not Found`, `422 Unprocessable Entity` (if nomination has already been accepted or rejected).

### 4.5 Admin Awards List / Create / Update

- `GET /api/admin/awards` — List all awards (active & inactive) with `search`, `isActive`, `page`, `limit`.
- `POST /api/admin/awards` — Create new award (`title`, `description`, `eligibilityCriteria`, `isActive`). Returns `201 Created`.
- `PATCH /api/admin/awards/:id` — Update award fields (`title`, `description`, `eligibilityCriteria`, `isActive`). Returns `200 OK`.

### 4.6 Admin User Management

- `GET /api/admin/users` — List registered customers with `search`, `page`, `limit`, and `nominationCount` (passwords never exposed).
- `GET /api/admin/users/:id` — Get single user details + `nominationCount`.
- `GET /api/admin/users/:id/nominations` — Get paginated nominations associated with a user.

