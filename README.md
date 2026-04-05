# Finance Dashboard Backend

A role-based REST API backend for a finance dashboard system built with Node.js, Express, and MongoDB.

---

## Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB with Mongoose
- **Auth**: JWT + bcryptjs
- **Validation**: Joi
- **Security**: Helmet, CORS, express-rate-limit

---

## Roles and Permissions

| Action                        | Viewer | Analyst | Admin |
|-------------------------------|--------|---------|-------|
| Login / Register              | ✅     | ✅      | ✅    |
| View own transactions         | ✅     | ✅      | ✅    |
| View all transactions         | ❌     | ❌      | ✅    |
| Create transactions           | ❌     | ✅      | ✅    |
| Update transactions           | ❌     | ✅      | ✅    |
| Delete transactions           | ❌     | ❌      | ✅    |
| View dashboard overview       | ✅     | ✅      | ✅    |
| View analytics and trends     | ❌     | ✅      | ✅    |
| Manage users                  | ❌     | ❌      | ✅    |

---

## Project Structure
```
finance-backend/
├── src/
│   ├── config/          # DB connection and seed script
│   ├── controllers/     # Request handlers
│   ├── middlewares/     # Auth, role guard, validation
│   ├── models/          # Mongoose schemas
│   ├── routes/          # Express routers
│   ├── services/        # Business logic
│   ├── utils/           # JWT, response helpers, error classes
│   └── validations/     # Joi schemas
├── server.js
├── .env.example
└── README.md
```

---

## Setup Instructions

### 1. Clone and install
```bash
git clone <your-repo-url>
cd finance-backend
npm install
```

### 2. Configure environment
```bash
cp .env.example .env
```

Fill in your `.env`:
```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/finance-db
JWT_SECRET=your_secret_key
JWT_EXPIRES_IN=7d
NODE_ENV=development
```

### 3. Seed the database
```bash
npm run seed
```

This creates 3 users and 20 transactions for testing.

**Test credentials:**

| Role    | Email                  | Password    |
|---------|------------------------|-------------|
| Admin   | admin@finance.com      | password123 |
| Analyst | analyst@finance.com    | password123 |
| Viewer  | viewer@finance.com     | password123 |

### 4. Run the server
```bash
npm run dev
```

Server runs on `http://localhost:5000`

---

## API Reference

### Auth

| Method | Endpoint            | Access | Description       |
|--------|---------------------|--------|-------------------|
| POST   | /api/auth/register  | Public | Register new user |
| POST   | /api/auth/login     | Public | Login and get JWT |
| GET    | /api/auth/me        | All    | Get current user  |

### Users

| Method | Endpoint                   | Access | Description           |
|--------|----------------------------|--------|-----------------------|
| GET    | /api/users                 | Admin  | Get all users         |
| GET    | /api/users/:id             | Admin  | Get user by ID        |
| PATCH  | /api/users/:id             | Admin  | Update user info      |
| PATCH  | /api/users/:id/role        | Admin  | Update user role      |
| PATCH  | /api/users/:id/status      | Admin  | Activate/deactivate   |
| DELETE | /api/users/:id             | Admin  | Delete user           |

### Transactions

| Method | Endpoint                   | Access          | Description              |
|--------|----------------------------|-----------------|--------------------------|
| GET    | /api/transactions          | All             | Get transactions          |
| GET    | /api/transactions/:id      | All             | Get transaction by ID     |
| POST   | /api/transactions          | Admin, Analyst  | Create transaction        |
| PATCH  | /api/transactions/:id      | Admin, Analyst  | Update transaction        |
| DELETE | /api/transactions/:id      | Admin           | Delete transaction        |

**Query parameters for GET /api/transactions:**

| Param      | Type   | Example              |
|------------|--------|----------------------|
| type       | string | income / expense     |
| category   | string | salary / food / rent |
| startDate  | date   | 2024-01-01           |
| endDate    | date   | 2024-03-31           |
| minAmount  | number | 1000                 |
| maxAmount  | number | 50000                |
| page       | number | 1                    |
| limit      | number | 10                   |
| sortBy     | string | date / amount        |
| sortOrder  | string | asc / desc           |

### Dashboard

| Method | Endpoint                      | Access          | Description               |
|--------|-------------------------------|-----------------|---------------------------|
| GET    | /api/dashboard                | All             | Full dashboard data        |
| GET    | /api/dashboard/overview       | All             | Summary totals             |
| GET    | /api/dashboard/recent         | All             | Recent transactions        |
| GET    | /api/dashboard/categories     | Admin, Analyst  | Category breakdown         |
| GET    | /api/dashboard/top-categories | Admin, Analyst  | Top income/expense cats    |
| GET    | /api/dashboard/monthly        | Admin, Analyst  | Monthly trends             |
| GET    | /api/dashboard/weekly         | Admin, Analyst  | Weekly trends              |

---

## Assumptions and Design Decisions

- Viewers and analysts can only see their own transactions. Admins see all.
- Soft delete is used for transactions — deleted records are flagged with `isDeleted: true` and filtered out automatically at the query level via a Mongoose pre-hook.
- Passwords are hashed with bcrypt (salt rounds: 12) and never returned in any response.
- JWT tokens expire in 7 days by default (configurable via `.env`).
- An admin cannot delete, deactivate, or change the role of their own account.
- Auth routes are rate limited to 10 requests per 15 minutes. All other API routes are limited to 100 per 15 minutes.
- `select: false` on the password field ensures it is never accidentally leaked in any query response.

---

## Error Response Format
```json
{
  "success": false,
  "message": "Error description here"
}
```

## Success Response Format
```json
{
  "success": true,
  "message": "Action description",
  "data": {},
  "meta": {
    "total": 20,
    "page": 1,
    "limit": 10,
    "totalPages": 2
  }
}
```