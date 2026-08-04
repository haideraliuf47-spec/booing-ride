# Ride Sharing Management System

A backend REST API built with **NestJS** for a ride-sharing platform supporting two roles — **Customer** and **Driver** — with JWT authentication and Casbin RBAC authorization.

---

## Table of Contents

- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [Authentication](#authentication)
- [Authorization (Casbin RBAC)](#authorization-casbin-rbac)
- [API Reference](#api-reference)
- [Ride Lifecycle](#ride-lifecycle)
- [Earnings Logic](#earnings-logic)
- [Error Responses](#error-responses)
- [Postman Collection](#postman-collection)

---

## Tech Stack

| Layer          | Technology              |
|----------------|-------------------------|
| Framework      | NestJS 10               |
| Language       | TypeScript 5            |
| Database       | MongoDB (via Mongoose)  |
| Authentication | JWT (passport-jwt)      |
| Authorization  | Casbin RBAC             |
| Validation     | class-validator         |

---

## Project Structure

```
src/
├── main.ts                          # Entry point, global ValidationPipe
├── app.module.ts                    # Root module, MongooseModule connection
│
├── common/
│   └── enums/
│       ├── role.enum.ts             # CUSTOMER | DRIVER
│       └── ride-status.enum.ts      # REQUESTED | ACCEPTED | IN_PROGRESS | COMPLETED | CANCELLED
│
├── config/
│   ├── rbac_model.conf              # Casbin RBAC model definition
│   └── policy.csv                   # Casbin permission policies
│
├── casbin/
│   ├── casbin.module.ts             # Global module — exports guard + enforcer
│   ├── casbin.provider.ts           # Loads enforcer from model + policy files
│   ├── casbin.guard.ts              # Enforces (role, resource, action) on every request
│   └── casbin-permission.decorator.ts  # @CasbinPermission(resource, action)
│
├── auth/
│   ├── auth.module.ts
│   ├── auth.controller.ts           # POST /auth/register, POST /auth/login
│   ├── auth.service.ts              # Registration, login, JWT signing
│   ├── jwt.strategy.ts              # Passport JWT strategy
│   ├── jwt-auth.guard.ts            # Validates Bearer token
│   └── dto/
│       ├── register.dto.ts
│       └── login.dto.ts
│
├── users/
│   ├── users.module.ts
│   ├── users.service.ts             # findByEmail, findById, create
│   ├── schemas/user.schema.ts       # Mongoose User schema
│   └── entities/user.entity.ts     # Re-exports from schema
│
├── rides/
│   ├── rides.module.ts
│   ├── rides.controller.ts          # All /rides endpoints
│   ├── rides.service.ts             # Full FSM logic + ownership checks
│   ├── schemas/ride.schema.ts       # Mongoose Ride schema
│   ├── entities/ride.entity.ts     # Re-exports from schema
│   └── dto/create-ride.dto.ts
│
└── drivers/
    ├── drivers.module.ts
    ├── drivers.controller.ts        # GET /drivers/earnings
    └── drivers.service.ts           # Earnings aggregation
```

---

## Getting Started

### Prerequisites

- Node.js >= 18
- MongoDB running locally on port `27017` (or a remote URI)

### Installation

```bash
npm install
```

### Create the database

MongoDB creates the database automatically on first connection. No manual setup required.

### Run the server

```bash
# Development (watch mode)
npm run start:dev

# Production build
npm run build
npm run start
```

Server starts on **http://localhost:3000**.

---

## Environment Variables

Create a `.env` file in the project root:

```env
JWT_SECRET=your-super-secret-key

# MongoDB
MONGODB_URI=mongodb://localhost:27017/ride_sharing
```

| Variable      | Default                                    | Description              |
|---------------|--------------------------------------------|--------------------------|
| `JWT_SECRET`  | `changeme`                                 | Secret used to sign JWTs |
| `MONGODB_URI` | `mongodb://localhost:27017/ride_sharing`   | MongoDB connection string |

---

## Authentication

All protected endpoints require a `Bearer` token in the `Authorization` header.

```
Authorization: Bearer <accessToken>
```

Tokens are obtained from `/auth/register` or `/auth/login` and expire after **24 hours**.

### JWT Payload

```json
{
  "sub": "<userId>",
  "email": "user@example.com",
  "role": "CUSTOMER"
}
```

---

## Authorization (Casbin RBAC)

Every protected route is guarded by two sequential guards:

```
Request → JwtAuthGuard → CasbinGuard → Controller
```

1. **JwtAuthGuard** — validates the Bearer token and populates `req.user`.
2. **CasbinGuard** — reads the `@CasbinPermission(resource, action)` decorator on the route, then calls `enforcer.enforce(role, resource, action)`. Returns **403** if denied.

### Permission Table

| Role     | Resource  | Action         | Endpoint                    |
|----------|-----------|----------------|-----------------------------|
| CUSTOMER | rides     | create         | POST /rides                 |
| CUSTOMER | rides     | read_own       | GET /rides                  |
| CUSTOMER | rides     | read_one_own   | GET /rides/:id              |
| CUSTOMER | rides     | cancel         | PATCH /rides/:id/cancel     |
| DRIVER   | rides     | read_available | GET /rides/available        |
| DRIVER   | rides     | accept         | PATCH /rides/:id/accept     |
| DRIVER   | rides     | start          | PATCH /rides/:id/start      |
| DRIVER   | rides     | complete       | PATCH /rides/:id/complete   |
| DRIVER   | earnings  | read           | GET /drivers/earnings       |

> **Note:** Casbin enforces role-level access. Data ownership (e.g. a customer can only view their own rides) is enforced inside the service layer.

---

## API Reference

### Auth

#### `POST /auth/register`
Register a new user.

**Request body:**
```json
{
  "email": "user@example.com",
  "password": "password123",
  "role": "CUSTOMER"
}
```

- `role` must be `CUSTOMER` or `DRIVER`
- `password` must be at least 8 characters

**Response `201`:**
```json
{ "accessToken": "<jwt>" }
```

---

#### `POST /auth/login`
Login with existing credentials.

**Request body:**
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response `201`:**
```json
{ "accessToken": "<jwt>" }
```

---

### Customer Endpoints

> All require `Authorization: Bearer <customerToken>`

#### `POST /rides`
Create a new ride request.

**Request body:**
```json
{
  "pickupLocation": "Downtown Station",
  "dropLocation": "Airport Terminal 2"
}
```

**Response `201`:** Ride object with `status: "REQUESTED"` and `fare: 10`.

---

#### `GET /rides`
Get all rides created by the authenticated customer (ride history).

**Response `200`:** Array of ride objects, newest first.

---

#### `GET /rides/:id`
Get the status and details of a specific ride owned by the customer.

**Response `200`:** Ride object.
**Response `404`:** Ride not found or doesn't belong to this customer.

---

#### `PATCH /rides/:id/cancel`
Cancel a ride. Only allowed when status is `REQUESTED` or `ACCEPTED`.

**Response `200`:** Updated ride with `status: "CANCELLED"`.
**Response `400`:** If the ride is already `IN_PROGRESS` or `COMPLETED`.

---

### Driver Endpoints

> All require `Authorization: Bearer <driverToken>`

#### `GET /rides/available`
List all rides with status `REQUESTED`, sorted oldest first.

**Response `200`:** Array of ride objects.

---

#### `PATCH /rides/:id/accept`
Accept a ride request. Sets the driver on the ride.

**Response `200`:** Updated ride with `status: "ACCEPTED"`.
**Response `400`:** If the ride is not in `REQUESTED` status.

---

#### `PATCH /rides/:id/start`
Start a ride. Only the driver who accepted the ride can start it.

**Response `200`:** Updated ride with `status: "IN_PROGRESS"`.
**Response `400`:** If the ride is not in `ACCEPTED` status.
**Response `403`:** If a different driver attempts to start the ride.

---

#### `PATCH /rides/:id/complete`
Mark a ride as completed. Only the assigned driver can complete it.

**Response `200`:** Updated ride with `status: "COMPLETED"`.
**Response `400`:** If the ride is not `IN_PROGRESS`.
**Response `403`:** If a different driver attempts to complete the ride.

---

#### `GET /drivers/earnings`
Get the authenticated driver's total earnings and completed ride count.

**Response `200`:**
```json
{
  "totalEarnings": 30.00,
  "completedRides": 3
}
```

---

## Ride Lifecycle

```
                    ┌──────────┐
                    │REQUESTED │  ◄── Created by Customer
                    └────┬─────┘
           Driver        │              Customer
           accepts       │              cancels
                         │         ┌──────────────┐
                    ┌────▼─────┐   │  CANCELLED   │
                    │ ACCEPTED │───►              │
                    └────┬─────┘   └──────────────┘
           Driver        │
           starts        │
                    ┌────▼──────────┐
                    │  IN_PROGRESS  │
                    └────┬──────────┘
           Driver        │
           completes     │
                    ┌────▼─────┐
                    │COMPLETED │
                    └──────────┘
```

**Rules:**
- Only the driver who accepted a ride can start or complete it.
- Customers can cancel only while status is `REQUESTED` or `ACCEPTED`.
- Any invalid state transition returns `400 Bad Request`.
- Once a driver accepts a ride, no other driver can accept it.

---

## Earnings Logic

Each ride has a fixed fare of **$10.00** set at creation time.

The earnings endpoint aggregates all `COMPLETED` rides for the requesting driver:

```
totalEarnings  = SUM(fare)  WHERE driverId = me AND status = COMPLETED
completedRides = COUNT(*)   WHERE driverId = me AND status = COMPLETED
```

---

## Error Responses

All errors follow NestJS's standard exception format:

```json
{
  "statusCode": 403,
  "message": "Role CUSTOMER is not permitted to perform 'read_available' on 'rides'",
  "error": "Forbidden"
}
```

| Status | Scenario |
|--------|----------|
| `400`  | Invalid input (validation), invalid FSM state transition |
| `401`  | Missing or invalid JWT token, wrong credentials |
| `403`  | Casbin denies access (wrong role), driver tries to act on another driver's ride |
| `404`  | Ride not found or not owned by the requesting user |
| `409`  | Email already registered |

---

## Postman Collection

A ready-to-import Postman collection is included: **`RideSharing.postman_collection.json`**

It includes:
- Auth folder (register + login, tokens auto-saved)
- Customer folder (full happy path, `rideId` auto-saved)
- Driver folder (accept → start → complete → earnings)
- Authorization checks (cross-role requests that must return 403)
- Validation error tests (bad inputs that must return 400/409)

**Import:** Postman → Import → select the JSON file. No environment setup needed — variables are stored at collection scope.
