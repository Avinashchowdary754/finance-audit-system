# 💰 Finance Audit & Approval System Backend

A production-quality backend system where financial records must go through an **approval workflow** before affecting dashboard summaries.

## 🏗️ Tech Stack

| Layer | Technology |
|---|---|
| Runtime | Node.js 18+ |
| Framework | Express.js |
| Database | PostgreSQL |
| ORM | Prisma |
| Auth | JWT (access + refresh tokens) |
| Validation | Joi |
| Logging | Winston + Morgan |
| Docs | Swagger / OpenAPI 3.0 |
| Security | Helmet, CORS, Rate Limiting |

---

## 📁 Project Structure

```
finance-audit-system/
├── prisma/
│   ├── schema.prisma          # Prisma ORM schema
│   └── schema.sql             # Reference SQL (for docs)
├── scripts/
│   └── seed.js                # Database seeder
├── src/
│   ├── config/
│   │   ├── database.js        # Prisma client + connect/disconnect
│   │   └── swagger.js         # Swagger/OpenAPI config
│   ├── controllers/
│   │   ├── auth.controller.js
│   │   ├── user.controller.js
│   │   ├── record.controller.js
│   │   └── dashboard.controller.js
│   ├── middleware/
│   │   ├── auth.middleware.js    # JWT verification
│   │   ├── role.middleware.js    # Role-based access control
│   │   ├── validate.middleware.js
│   │   └── error.middleware.js  # Global error handler
│   ├── routes/
│   │   ├── index.js
│   │   ├── auth.routes.js
│   │   ├── user.routes.js
│   │   ├── record.routes.js
│   │   └── dashboard.routes.js
│   ├── services/
│   │   ├── auth.service.js
│   │   ├── user.service.js
│   │   ├── record.service.js
│   │   └── dashboard.service.js
│   ├── utils/
│   │   ├── AppError.js
│   │   ├── jwt.js
│   │   ├── logger.js
│   │   └── response.js
│   ├── validators/
│   │   ├── auth.validator.js
│   │   └── record.validator.js
│   ├── app.js                 # Express app setup
│   └── server.js              # Entry point
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

---

## 🚀 Setup Instructions

### Prerequisites

- **Node.js** v18 or higher — [Download](https://nodejs.org)
- **PostgreSQL** v13 or higher — [Download](https://www.postgresql.org/download/)
- **npm** v8+

### Step 1 — Clone & install

```bash
# Navigate into the project
cd finance-audit-system

# Install dependencies
npm install
```

### Step 2 — Configure environment

```bash
# Copy the example env file
cp .env.example .env
```

Open `.env` and update these values:

```env
NODE_ENV=development
PORT=5000

# Replace with your actual PostgreSQL connection string
DATABASE_URL="postgresql://YOUR_USER:YOUR_PASSWORD@localhost:5432/finance_audit_db"

# Change these secrets in production!
JWT_SECRET=your_super_secret_jwt_key_min_32_characters_long
JWT_REFRESH_SECRET=your_refresh_secret_key_also_change_this
```

### Step 3 — Create the database

```bash
# In PostgreSQL (psql or pgAdmin), run:
CREATE DATABASE finance_audit_db;
```

### Step 4 — Run Prisma migrations

```bash
# Generate Prisma client + push schema to DB
npx prisma generate
npx prisma db push

# OR use migrations (recommended for production)
npx prisma migrate dev --name init
```

### Step 5 — Seed the database

```bash
npm run seed
```

This creates **4 demo users** and **15 sample financial records**:

| Role | Email | Password |
|---|---|---|
| ADMIN | admin@financeaudit.com | Admin@1234 |
| ANALYST | analyst@financeaudit.com | Analyst@1234 |
| ANALYST | analyst2@financeaudit.com | Analyst@1234 |
| VIEWER | viewer@financeaudit.com | Viewer@1234 |

### Step 6 — Start the server

```bash
# Development (with auto-reload)
npm run dev

# Production
npm start
```

Server starts at: **http://localhost:5000**

---

## 📖 API Documentation

- **Swagger UI**: http://localhost:5000/api/docs
- **Health Check**: http://localhost:5000/api/v1/health
- **Swagger JSON**: http://localhost:5000/api/docs.json

---

## 🔐 Role Permissions

| Action | VIEWER | ANALYST | ADMIN |
|---|---|---|---|
| Register / Login | ✅ | ✅ | ✅ |
| View dashboard summary | ✅ | ✅ | ✅ |
| View approved records | ✅ | ✅ | ✅ |
| View own pending/rejected records | ❌ | ✅ | ✅ |
| View all records (any status) | ❌ | ❌ | ✅ |
| Create financial records | ❌ | ✅ | ✅ |
| Update own pending records | ❌ | ✅ | ✅ |
| Update any record | ❌ | ❌ | ✅ |
| Approve records | ❌ | ❌ | ✅ |
| Reject records | ❌ | ❌ | ✅ |
| Delete records | ❌ | ❌ | ✅ |
| Manage users | ❌ | ❌ | ✅ |
| View approval stats | ❌ | ✅ | ✅ |

---

## 📋 API Endpoints

### Auth
| Method | Endpoint | Description | Auth Required |
|---|---|---|---|
| POST | `/api/v1/auth/register` | Register (creates VIEWER) | No |
| POST | `/api/v1/auth/login` | Login, returns JWT | No |
| GET | `/api/v1/auth/me` | Get current user | Yes |
| POST | `/api/v1/auth/logout` | Logout | Yes |

### Users (ADMIN only)
| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/v1/users` | Create user with any role |
| GET | `/api/v1/users` | List users (paginated, filterable) |
| GET | `/api/v1/users/:id` | Get user by ID |
| PATCH | `/api/v1/users/:id` | Update user |
| DELETE | `/api/v1/users/:id` | Soft delete user |

### Financial Records
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/api/v1/records` | ADMIN, ANALYST | Create record (PENDING) |
| GET | `/api/v1/records` | All | List records (role-filtered) |
| GET | `/api/v1/records/:id` | All | Get record detail |
| PATCH | `/api/v1/records/:id` | ADMIN, ANALYST | Update (if PENDING) |
| DELETE | `/api/v1/records/:id` | ADMIN | Soft delete |
| PATCH | `/api/v1/records/:id/approve` | ADMIN | Approve record |
| PATCH | `/api/v1/records/:id/reject` | ADMIN | Reject with note |

### Dashboard
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/api/v1/dashboard/summary` | All | Income, expenses, balance, categories |
| GET | `/api/v1/dashboard/monthly-trend` | All | Last 12 months trend |
| GET | `/api/v1/dashboard/approval-stats` | ADMIN, ANALYST | Approval queue stats |

---

## 📦 Example Requests & Responses

### Register
```http
POST /api/v1/auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "SecurePass123"
}
```
```json
{
  "success": true,
  "message": "Registration successful",
  "data": {
    "user": { "id": "...", "name": "John Doe", "email": "john@example.com", "role": "VIEWER" },
    "tokens": { "accessToken": "eyJ...", "refreshToken": "eyJ..." }
  }
}
```

### Login
```http
POST /api/v1/auth/login
Content-Type: application/json

{
  "email": "admin@financeaudit.com",
  "password": "Admin@1234"
}
```

### Create Financial Record
```http
POST /api/v1/records
Authorization: Bearer <token>
Content-Type: application/json

{
  "amount": 5000.00,
  "type": "INCOME",
  "category": "Sales Revenue",
  "notes": "Q1 client payment",
  "date": "2024-03-15"
}
```
```json
{
  "success": true,
  "message": "Financial record created successfully",
  "data": {
    "record": {
      "id": "clx...",
      "amount": "5000.00",
      "type": "INCOME",
      "category": "Sales Revenue",
      "status": "PENDING",
      "createdBy": { "id": "...", "name": "Alice Analyst" }
    }
  }
}
```

### Approve a Record (ADMIN)
```http
PATCH /api/v1/records/:id/approve
Authorization: Bearer <admin-token>
```

### Reject a Record (ADMIN)
```http
PATCH /api/v1/records/:id/reject
Authorization: Bearer <admin-token>
Content-Type: application/json

{
  "rejectionNote": "Amount does not match invoice #1234"
}
```

### Get Dashboard Summary
```http
GET /api/v1/dashboard/summary
Authorization: Bearer <token>
```
```json
{
  "success": true,
  "data": {
    "summary": {
      "totalIncome": 82800,
      "totalExpenses": 56150,
      "netBalance": 26650,
      "incomeCount": 5,
      "expenseCount": 6,
      "pendingApprovals": 4
    },
    "categoryBreakdown": [
      { "category": "Sales Revenue", "income": 64300, "expense": 0, "net": 64300, "count": 3 }
    ],
    "recentTransactions": [...]
  }
}
```

### Filter Records
```http
GET /api/v1/records?type=INCOME&status=APPROVED&startDate=2024-01-01&endDate=2024-12-31&page=1&limit=10&sortBy=date&sortOrder=desc
Authorization: Bearer <token>
```

---

## 🧪 Testing with Postman

1. **Import collection**: Use the Swagger JSON at `/api/docs.json`
2. **Login** as admin to get your token
3. **Set token**: In Postman, go to Authorization → Bearer Token → paste token
4. **Test flow**:
   - Login as ANALYST → Create a record → verify status is PENDING
   - Login as ADMIN → Approve the record → check dashboard updates
   - Login as VIEWER → Verify only approved records are visible

### Quick Test Flow
```bash
# 1. Login as admin
curl -X POST http://localhost:5000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@financeaudit.com","password":"Admin@1234"}'

# 2. Use token from above in subsequent requests
TOKEN="<paste_access_token_here>"

# 3. Get dashboard
curl http://localhost:5000/api/v1/dashboard/summary \
  -H "Authorization: Bearer $TOKEN"

# 4. Get all records
curl "http://localhost:5000/api/v1/records?page=1&limit=5" \
  -H "Authorization: Bearer $TOKEN"
```

---

## ⚙️ Workflow: Approval System

```
ANALYST creates record
        │
        ▼
   status = PENDING
        │
   ADMIN reviews
        │
   ┌────┴────┐
   ▼         ▼
APPROVED  REJECTED
   │         │
Affects    Does NOT
dashboard  affect
           dashboard
```

Key rules:
- Only **APPROVED** records affect dashboard totals
- **PENDING** and **REJECTED** records are excluded from all calculations
- ADMIN can approve or reject with a mandatory rejection note
- A REJECTED record can be edited and resubmitted (resets to PENDING)
- An APPROVED record **cannot** be edited, only deleted by ADMIN

---

## 🔧 Environment Variables Reference

| Variable | Default | Description |
|---|---|---|
| `NODE_ENV` | development | Environment |
| `PORT` | 5000 | Server port |
| `DATABASE_URL` | — | PostgreSQL connection string |
| `JWT_SECRET` | — | Access token secret (min 32 chars) |
| `JWT_EXPIRES_IN` | 7d | Access token expiry |
| `JWT_REFRESH_SECRET` | — | Refresh token secret |
| `JWT_REFRESH_EXPIRES_IN` | 30d | Refresh token expiry |
| `RATE_LIMIT_WINDOW_MS` | 900000 | Rate limit window (15 min) |
| `RATE_LIMIT_MAX` | 100 | Max requests per window |
| `BCRYPT_SALT_ROUNDS` | 12 | Password hashing rounds |

---

## 🗄️ Useful Prisma Commands

```bash
# View DB in browser (Prisma Studio)
npx prisma studio

# Reset DB and re-run migrations
npx prisma migrate reset

# Generate Prisma Client after schema changes
npx prisma generate

# View migration status
npx prisma migrate status
```
