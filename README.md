# 🎉 EventHive – Event & Ticket Booking API

> A modular REST API for managing community events, ticket reservations with seat-count inventory, and role-based event organization.

Built with **Node.js, TypeScript, Express 5 and PostgreSQL** (raw SQL with the native `pg` driver, no ORM).

---

## 📖 Project Overview

EventHive lets organizers publish events and lets attendees discover and book tickets for them.

- **Attendees** can register, log in, browse and search all events, book tickets (seat availability and price are calculated automatically), view their own booking history and cancel their own bookings.
- **Organizers** can do everything an attendee can, except book tickets for their **own** events. They can also create, update and delete the events they organize.

All events are publicly visible; there is no draft/published state.

🔗 **GitHub Repository:** https://github.com/shawonndev/next_a_test

---

## 🌍 Live Deployment

**Live URL:** `TODO: add your live deployment URL here`

**API Base URL:** `TODO: <your-live-url>/api/v1`

Opening the root URL returns a `"This is root"` success response, which confirms the server is up.

---

## 🚀 Setup Instructions

### Prerequisites

- **Node.js** 22.x or 24.x (LTS)
- **npm**
- A **PostgreSQL** database (this project uses [NeonDB](https://neon.tech), any PostgreSQL connection string works)

### 1. Clone the repository

```bash
git clone https://github.com/shawonndev/next_a_test.git
cd next_a_test
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env` file in the project root from the example file and fill in your own values (see the **Environment Variables** section below):

```bash
cp .env.example .env
```

### 4. Run the project

```bash
# Development (watch mode)
npm run dev
```

On start-up the server creates the `users`, `events` and `bookings` tables if they do not already exist, then listens on `PORT`. Visit `http://localhost:3000/` and you should receive a `"This is root"` success response.

```bash
# Compile TypeScript to ./dist
npm run build
```

---

## 🔑 Environment Variables (`.env.example`)

The project reads these variables from a `.env` file in the project root. A ready-to-copy template is included in the repository as `.env.example`:

```env
PORT=3000
DATABASE_URL=give_neondb_url_here
JWT_SECRET=give_JWT_Secret_here
JWT_EXPIRES_IN=7d
```

| Variable         | Description                                                         |
| ---------------- | ------------------------------------------------------------------- |
| `PORT`           | Port the server listens on (e.g. `3000`)                            |
| `DATABASE_URL`   | PostgreSQL connection string (e.g. from NeonDB)                     |
| `JWT_SECRET`     | Secret key used to sign and verify JWTs                             |
| `JWT_EXPIRES_IN` | Token lifetime (e.g. `7d`). Falls back to `7d` when not set         |

> The `.env` file is git-ignored. Never commit real credentials.

---

## 🎤 Technical Interview Video

🎥 **Video link:** `TODO: add your Google Drive (Anyone with the link) or YouTube (Unlisted) URL`

---

## 🌐 API Documentation

**Base URL (local):** `http://localhost:3000/api/v1`
**Base URL (live):** `TODO: <your-live-url>/api/v1`

### Endpoint Summary

| #  | Method  | Endpoint                         | Access                                  | Description                      |
| -- | ------- | -------------------------------- | --------------------------------------- | -------------------------------- |
| 1  | `POST`  | `/api/v1/auth/signup`            | Public                                  | Register a new user              |
| 2  | `POST`  | `/api/v1/auth/login`             | Public                                  | Log in and receive a JWT         |
| 3  | `POST`  | `/api/v1/events`                 | Protected (`organizer`)                 | Create an event                  |
| 4  | `GET`   | `/api/v1/events`                 | Public                                  | List events (optional `?search=`)|
| 5  | `GET`   | `/api/v1/events/:id`             | Public                                  | Get a single event with organizer|
| 6  | `PATCH` | `/api/v1/events/:id`             | Protected (`organizer`, event owner)    | Update an event                  |
| 7  | `DELETE`| `/api/v1/events/:id`             | Protected (`organizer`, event owner)    | Delete an event                  |
| 8  | `POST`  | `/api/v1/bookings`               | Protected (`attendee` or `organizer`)   | Book tickets for an event        |
| 9  | `GET`   | `/api/v1/bookings`               | Protected (any authenticated user)      | Get the current user's bookings  |
| 10 | `PATCH` | `/api/v1/bookings/:id/cancel`    | Protected (booking owner)               | Cancel a booking                 |

### 🔐 Authentication & Authorization

- After login you receive a **JWT** whose payload is `{ "id": <user id>, "role": "<role>" }`.
- Send it in the `Authorization` header. Both formats are accepted:
  - `Authorization: Bearer <JWT_TOKEN>`
  - `Authorization: <JWT_TOKEN>`
- A missing, malformed, expired or invalid token returns **`401`**.
- A valid token with an insufficient role returns **`403`**.
- After verification, the decoded payload is attached to `req.user` (typed through `src/middleware/index.d.ts`).
- For routes with an `:id`, the resource is checked first (`404`), then ownership/permission (`403`).

### Standard Response Formats

**Success**

```json
{
  "success": true,
  "message": "Operation description",
  "data": {}
}
```

**Error**

```json
{
  "success": false,
  "message": "Validation Error",
  "errors": [{ "field": "tickets_booked", "message": "Must be at least 1" }]
}
```

The `errors` array is only present for validation failures. Unexpected server errors return `500` with the message `"Internal Server Error"`; stack traces and raw SQL errors are never exposed.

---

### 🔹 Authentication Module

#### 1. User Registration

- **Endpoint:** `POST /api/v1/auth/signup`
- **Access:** Public
- **Request body:** `role` is optional and defaults to `attendee`. Only `attendee` and `organizer` are accepted.

```json
{
  "name": "Sarah Connor",
  "email": "sarah@eventhive.com",
  "password": "securePassword123",
  "role": "organizer"
}
```

- **Validation:** `name` and `password` must be non-empty strings, `email` must be a valid email address, `role` must be `attendee` or `organizer`.
- **Success (`201 Created`):**

```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "id": 1,
    "name": "Sarah Connor",
    "email": "sarah@eventhive.com",
    "role": "organizer",
    "created_at": "2026-11-15T09:00:00.000Z",
    "updated_at": "2026-11-15T09:00:00.000Z"
  }
}
```

- **Errors:** `400` validation failure · `409` email already registered

#### 2. User Login

- **Endpoint:** `POST /api/v1/auth/login`
- **Access:** Public
- **Request body:**

```json
{
  "email": "sarah@eventhive.com",
  "password": "securePassword123"
}
```

- **Success (`200 OK`):**

```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": 1,
      "name": "Sarah Connor",
      "email": "sarah@eventhive.com",
      "role": "organizer"
    }
  }
}
```

- **Errors:** `400` validation failure · `401` invalid email or password (the same message is used for both cases)

---

### 🔹 Events Module

#### 3. Create Event

- **Endpoint:** `POST /api/v1/events`
- **Access:** Protected (`organizer` only)
- **Headers:** `Authorization: Bearer <JWT_TOKEN>` (or `Authorization: <JWT_TOKEN>`)
- **Request body:**

```json
{
  "title": "TypeScript Advanced Architecture",
  "description": "Deep dive into enterprise TS patterns and modular design.",
  "category": "tech",
  "date": "2026-12-10T10:00:00.000Z",
  "location": "Dhaka Tech Hub",
  "total_seats": 50,
  "price": 1500.00
}
```

- **Validation:** `title`, `description`, `category` and `location` must be non-empty strings · `date` must be a valid ISO date string · `total_seats` must be a whole number greater than 0 · `price` must be a number that is 0 or greater with at most 2 decimal places.
- **Notes:** `organizer_id` is taken from the JWT (`req.user.id`), never from the body. `available_seats` is initialized equal to `total_seats`.
- **Success (`201 Created`):**

```json
{
  "success": true,
  "message": "Event created successfully",
  "data": {
    "id": 1,
    "title": "TypeScript Advanced Architecture",
    "description": "Deep dive into enterprise TS patterns and modular design.",
    "category": "tech",
    "date": "2026-12-10T10:00:00.000Z",
    "location": "Dhaka Tech Hub",
    "total_seats": 50,
    "available_seats": 50,
    "price": "1500.00",
    "organizer_id": 1,
    "created_at": "2026-11-15T10:30:00.000Z",
    "updated_at": "2026-11-15T10:30:00.000Z"
  }
}
```

- **Errors:** `400` validation failure · `401` missing/invalid token · `403` caller is not an organizer

#### 4. Get All Events (with optional search)

- **Endpoint:** `GET /api/v1/events` or `GET /api/v1/events?search=TypeScript`
- **Access:** Public
- **Query parameters:**
  - `search` *(optional)*: case-insensitive partial match (`ILIKE`) on `title` or `description`. When omitted, all events are returned, newest first (`created_at` descending).
- **Success (`200 OK`):**

```json
{
  "success": true,
  "message": "Events retrieved successfully",
  "data": [
    {
      "id": 1,
      "title": "TypeScript Advanced Architecture",
      "description": "Deep dive into enterprise TS patterns and modular design.",
      "category": "tech",
      "date": "2026-12-10T10:00:00.000Z",
      "location": "Dhaka Tech Hub",
      "total_seats": 50,
      "available_seats": 50,
      "price": "1500.00",
      "organizer_id": 1,
      "created_at": "2026-11-15T10:30:00.000Z",
      "updated_at": "2026-11-15T10:30:00.000Z"
    }
  ]
}
```

An empty result returns `200` with `"data": []`.

#### 5. Get Single Event by ID

- **Endpoint:** `GET /api/v1/events/:id`
- **Access:** Public
- **Success (`200 OK`):**

```json
{
  "success": true,
  "message": "Event retrieved successfully",
  "data": {
    "id": 1,
    "title": "TypeScript Advanced Architecture",
    "description": "Deep dive into enterprise TS patterns and modular design.",
    "category": "tech",
    "date": "2026-12-10T10:00:00.000Z",
    "location": "Dhaka Tech Hub",
    "total_seats": 50,
    "available_seats": 50,
    "price": "1500.00",
    "organizer_id": 1,
    "organizer": {
      "id": 1,
      "name": "Sarah Connor",
      "email": "sarah@eventhive.com"
    },
    "created_at": "2026-11-15T10:30:00.000Z",
    "updated_at": "2026-11-15T10:30:00.000Z"
  }
}
```

- **Errors:** `400` invalid id · `404` event not found

#### 6. Update Event

- **Endpoint:** `PATCH /api/v1/events/:id`
- **Access:** Protected (only the `organizer` who created the event; any other user gets `403`)
- **Headers:** `Authorization: Bearer <JWT_TOKEN>` (or `Authorization: <JWT_TOKEN>`)
- **Updatable fields:** `title`, `description`, `category`, `date`, `location`, `total_seats`, `price` (at least one is required). Only the fields present in the body are changed.
- **Request body:**

```json
{
  "title": "TypeScript Masterclass",
  "total_seats": 60
}
```

- **Validation:** the same rules as event creation apply to each provided field. When `date` is sent it must be a full ISO 8601 UTC timestamp such as `2026-12-10T10:00:00.000Z`.
- **Seat adjustment rule:** the confirmed tickets already sold are summed. When `total_seats` is updated, `available_seats = new_total_seats - sold`. If that would be negative, the request is rejected with `400`. If `total_seats` is not in the request, `available_seats` stays unchanged.
  *Example:* an event has 50 seats and 10 are sold. Updating `total_seats` to 60 gives `available_seats = 50`.
- **Price rule:** changing `price` only affects future bookings; existing bookings keep their original `total_price`.
- **Success (`200 OK`)** *(example assumes no tickets have been sold yet)*:

```json
{
  "success": true,
  "message": "Event updated successfully",
  "data": {
    "id": 1,
    "title": "TypeScript Masterclass",
    "description": "Deep dive into enterprise TS patterns and modular design.",
    "category": "tech",
    "date": "2026-12-10T10:00:00.000Z",
    "location": "Dhaka Tech Hub",
    "total_seats": 60,
    "available_seats": 60,
    "price": "1500.00",
    "organizer_id": 1,
    "created_at": "2026-11-15T10:30:00.000Z",
    "updated_at": "2026-11-15T11:00:00.000Z"
  }
}
```

- **Errors:** `400` validation failure / empty body / `total_seats` below tickets sold · `401` missing/invalid token · `403` not the owner · `404` event not found

#### 7. Delete Event

- **Endpoint:** `DELETE /api/v1/events/:id`
- **Access:** Protected (only the `organizer` who created the event)
- **Headers:** `Authorization: Bearer <JWT_TOKEN>` (or `Authorization: <JWT_TOKEN>`)
- **Business rule:** if the event has any `confirmed` bookings, deletion is refused with `400` to preserve booking history. Otherwise the event is deleted, and any remaining `cancelled` bookings of that event are removed with it (cascade delete).
- **Success (`200 OK`):**

```json
{
  "success": true,
  "message": "Event deleted successfully",
  "data": null
}
```

- **Errors:** `400` event has confirmed bookings / invalid id · `401` missing/invalid token · `403` not the owner · `404` event not found

---

### 🔹 Bookings Module

#### 8. Book Event Tickets

- **Endpoint:** `POST /api/v1/bookings`
- **Access:** Protected (`attendee` or `organizer`)
- **Headers:** `Authorization: Bearer <JWT_TOKEN>` (or `Authorization: <JWT_TOKEN>`)
- **Request body:**

```json
{
  "event_id": 1,
  "tickets_booked": 2
}
```

- **Validation:** `event_id` and `tickets_booked` must both be whole numbers of at least 1.
- **Business rules (in order):**
  1. The event must exist, otherwise `404`.
  2. An organizer cannot book their own event, otherwise `403`.
  3. The event date must not have passed, otherwise `400`.
  4. `available_seats` must be at least `tickets_booked`, otherwise `400` (sold out / insufficient seats).
  5. `total_price = event.price * tickets_booked`.
  6. A booking is inserted with status `confirmed` and the event's `available_seats` is decremented.
- **Success (`201 Created`):**

```json
{
  "success": true,
  "message": "Tickets booked successfully",
  "data": {
    "id": 1,
    "event_id": 1,
    "attendee_id": 2,
    "tickets_booked": 2,
    "total_price": "3000.00",
    "status": "confirmed",
    "created_at": "2026-11-15T11:15:00.000Z",
    "updated_at": "2026-11-15T11:15:00.000Z"
  }
}
```

- **Errors:** `400` validation failure / insufficient seats / event already passed · `401` missing/invalid token · `403` organizer booking their own event · `404` event not found

#### 9. Get User Bookings

- **Endpoint:** `GET /api/v1/bookings`
- **Access:** Protected (any authenticated user). Only the bookings of the logged-in user are returned, newest first.
- **Headers:** `Authorization: Bearer <JWT_TOKEN>` (or `Authorization: <JWT_TOKEN>`)
- **Success (`200 OK`):**

```json
{
  "success": true,
  "message": "Bookings retrieved successfully",
  "data": [
    {
      "id": 1,
      "event": {
        "id": 1,
        "title": "TypeScript Masterclass",
        "date": "2026-12-10T10:00:00.000Z",
        "location": "Dhaka Tech Hub"
      },
      "tickets_booked": 2,
      "total_price": "3000.00",
      "status": "confirmed",
      "created_at": "2026-11-15T11:15:00.000Z"
    }
  ]
}
```

An empty list returns `200` with `"data": []`.

- **Errors:** `401` missing/invalid token

#### 10. Cancel Booking

- **Endpoint:** `PATCH /api/v1/bookings/:id/cancel`
- **Access:** Protected (any authenticated user who owns the booking)
- **Headers:** `Authorization: Bearer <JWT_TOKEN>` (or `Authorization: <JWT_TOKEN>`)
- **Business rules (in order):**
  1. The booking must exist, otherwise `404`. If it belongs to another user, `403`.
  2. If the booking is already `cancelled`, `409`.
  3. If the event date has already passed, `400`.
  4. The booking status is set to `cancelled` and `tickets_booked` is added back to the event's `available_seats`.
- **Success (`200 OK`):**

```json
{
  "success": true,
  "message": "Booking cancelled successfully",
  "data": {
    "id": 1,
    "event_id": 1,
    "attendee_id": 2,
    "tickets_booked": 2,
    "total_price": "3000.00",
    "status": "cancelled",
    "created_at": "2026-11-15T11:15:00.000Z",
    "updated_at": "2026-11-15T12:00:00.000Z"
  }
}
```

- **Errors:** `400` invalid id / event already passed · `401` missing/invalid token · `403` booking belongs to another user · `404` booking not found · `409` already cancelled

---

### 🚨 HTTP Status Codes

| Code  | Meaning                                                                                                                                     |
| ----- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| `200` | Successful `GET`, `PATCH` or `DELETE`                                                                                                       |
| `201` | Resource created successfully                                                                                                               |
| `400` | Validation failure, invalid id, insufficient seats, event already passed, `total_seats` lower than tickets sold, or deletion blocked by confirmed bookings |
| `401` | Missing, expired or invalid JWT                                                                                                             |
| `403` | Insufficient role, organizer booking their own event, or accessing a resource owned by another user                                         |
| `404` | Event, booking or user not found                                                                                                            |
| `409` | Email already registered, or the booking is already cancelled                                                                               |
| `500` | Unexpected server or database failure                                                                                                       |

---

## ✨ Features

- JWT-based authentication (`signup` / `login`) with bcrypt password hashing
- Role-based access control (`attendee` and `organizer`)
- Event CRUD with ownership checks (only the organizer who created an event can update or delete it)
- Case-insensitive event search (`ILIKE`) on title and description
- Ticket booking with automatic seat validation and `total_price` calculation
- Booking cancellation that returns the seats to the event
- Seat re-calculation when an organizer changes `total_seats`
- Deletion of an event is blocked while it has confirmed bookings
- Centralized error handling with a custom `AppError` class
- Parameterized SQL on every query (no string concatenation of user input)
- Database-level integrity with `CHECK`, `UNIQUE`, `NOT NULL` and foreign key constraints

---

## 🛠️ Technology Stack

| Technology         | Usage                                                                     |
| ------------------ | ------------------------------------------------------------------------- |
| **Node.js**        | Runtime (LTS 22.x or 24.x)                                                |
| **TypeScript**     | Strict mode enabled (`"strict": true`)                                    |
| **Express.js 5**   | HTTP framework                                                            |
| **PostgreSQL**     | Relational database, accessed through the native `pg` driver (`Pool`)     |
| **NeonDB**         | Hosted PostgreSQL database                                                |
| **bcrypt**         | Password hashing (10 salt rounds)                                         |
| **jsonwebtoken**   | JWT generation and verification                                           |
| **dotenv**         | Environment variable loading                                              |
| **cookie-parser**  | Cookie parsing middleware                                                 |
| **tsx**            | TypeScript execution and watch mode for development                       |
| **Custom validators** | Request body and path-parameter validation middleware per module       |

---

## 🏗️ Architecture & Folder Structure

The project uses a **feature-based (modular) architecture**. Each module owns its route, validation, controller and service files. A request flows through:

`route` → `validation middleware` → `controller` → `service` (runs the SQL through the shared `pg` Pool)

```
├── .env.example
├── .gitignore
├── README.md
├── package.json
├── package-lock.json
├── tsconfig.json
└── src/
    ├── app.ts                      # Express app, route mounting, global error handler
    ├── server.ts                   # Entry point: initializes DB and starts the server
    ├── config/
    │   ├── db.ts                   # pg Pool + table creation (initDB)
    │   └── env.ts                  # Environment variable loading
    ├── middleware/
    │   ├── auth.middleware.ts      # verifyToken + verifyRole (RBAC)
    │   ├── error.middleware.ts     # Centralized error handler
    │   └── index.d.ts              # Adds req.user to Express's Request type
    ├── modules/
    │   ├── auth/
    │   │   ├── auth.route.ts
    │   │   ├── auth.validation.ts
    │   │   ├── auth.controller.ts
    │   │   └── auth.service.ts
    │   ├── event/
    │   │   ├── event.route.ts
    │   │   ├── event.validation.ts
    │   │   ├── event.controller.ts
    │   │   └── event.service.ts
    │   └── booking/
    │       ├── booking.route.ts
    │       ├── booking.validation.ts
    │       ├── booking.controller.ts
    │       └── booking.service.ts
    ├── types/
    │   └── index.ts                # Shared TypeScript interfaces
    └── utils/
        ├── AppError.ts             # Custom error class
        └── sendResponse.ts         # Standard success response helper
```

---

## 🗄️ Database Schema

Three tables are used: `users`, `events` and `bookings`. They are created automatically on server start (`CREATE TABLE IF NOT EXISTS`), so no manual migration is needed.

### `users`

| Field        | Type / Constraint                                                          |
| ------------ | -------------------------------------------------------------------------- |
| `id`         | `SERIAL` primary key                                                       |
| `name`       | `VARCHAR(250)`, not null                                                   |
| `email`      | `VARCHAR(250)`, unique, not null                                           |
| `password`   | `VARCHAR(250)`, not null (bcrypt hash, never returned in responses)        |
| `role`       | `VARCHAR(50)`, not null, default `attendee`, must be `attendee` or `organizer` |
| `created_at` | `TIMESTAMPTZ`, default `NOW()`                                             |
| `updated_at` | `TIMESTAMPTZ`, default `NOW()`                                             |

### `events`

| Field             | Type / Constraint                                                      |
| ----------------- | ---------------------------------------------------------------------- |
| `id`              | `SERIAL` primary key                                                   |
| `title`           | `VARCHAR(150)`, not null                                               |
| `description`     | `TEXT`, not null                                                       |
| `category`        | `VARCHAR(50)`, not null                                                |
| `date`            | `TIMESTAMPTZ`, not null                                                |
| `location`        | `VARCHAR(150)`, not null                                               |
| `total_seats`     | `INT`, not null, must be greater than 0                                |
| `available_seats` | `INT`, not null, never below 0 and never above `total_seats`           |
| `price`           | `NUMERIC(10,2)`, not null, must be 0 or greater                        |
| `organizer_id`    | `INT`, not null, foreign key → `users(id)`                             |
| `created_at`      | `TIMESTAMPTZ`, default `NOW()`                                         |
| `updated_at`      | `TIMESTAMPTZ`, default `NOW()`                                         |

### `bookings`

| Field            | Type / Constraint                                                       |
| ---------------- | ----------------------------------------------------------------------- |
| `id`             | `SERIAL` primary key                                                    |
| `event_id`       | `INT`, not null, foreign key → `events(id)` with `ON DELETE CASCADE`    |
| `attendee_id`    | `INT`, not null, foreign key → `users(id)`                              |
| `tickets_booked` | `INT`, not null, must be greater than 0                                 |
| `total_price`    | `NUMERIC(14,2)`, not null, must be 0 or greater                         |
| `status`         | `VARCHAR(50)`, not null, default `confirmed`, `confirmed` or `cancelled`|
| `created_at`     | `TIMESTAMPTZ`, default `NOW()`                                          |
| `updated_at`     | `TIMESTAMPTZ`, default `NOW()`                                          |

<details>
<summary><strong>View the SQL used to create the tables</strong></summary>

```sql
CREATE TABLE IF NOT EXISTS users(
  id SERIAL PRIMARY KEY,
  name VARCHAR(250) NOT NULL,
  email VARCHAR(250) UNIQUE NOT NULL,
  password VARCHAR(250) NOT NULL,
  role VARCHAR(50) CHECK (role IN('organizer','attendee')) NOT NULL DEFAULT 'attendee',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS events(
  id SERIAL PRIMARY KEY,
  title VARCHAR(150) NOT NULL,
  description TEXT NOT NULL,
  category VARCHAR(50) NOT NULL,
  date TIMESTAMPTZ NOT NULL,
  location VARCHAR(150) NOT NULL,
  total_seats INT NOT NULL CHECK(total_seats > 0),
  available_seats INT NOT NULL CHECK(available_seats >= 0 AND total_seats >= available_seats),
  price NUMERIC(10,2) NOT NULL CHECK(price >= 0),
  organizer_id INT NOT NULL REFERENCES users(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS bookings(
  id SERIAL PRIMARY KEY,
  event_id INT NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  attendee_id INT NOT NULL REFERENCES users(id),
  tickets_booked INT NOT NULL CHECK(tickets_booked > 0),
  total_price NUMERIC(14,2) NOT NULL CHECK(total_price >= 0),
  status VARCHAR(50) NOT NULL DEFAULT 'confirmed' CHECK(status IN('confirmed','cancelled')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);
```

</details>

---

## 👤 Author

Built by [shawonndev](https://github.com/shawonndev).