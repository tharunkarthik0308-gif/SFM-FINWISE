# Smart Finance Manager — Spring Boot Backend

Java 21 + Spring Boot REST API and PostgreSQL backend for **Smart Finance Manager**, located separately from the React frontend in `backend/`.

## Prerequisites

- Java 21 (JDK 21)
- Docker Desktop (for local PostgreSQL via `docker-compose.yml`) or a local PostgreSQL 16+ instance
- Maven Wrapper (`./mvnw` / `.\mvnw.cmd` included)

## Environment Setup

1. Copy `.env.example` to `.env` inside `backend/`:
   ```powershell
   Copy-Item .env.example .env
   ```
2. Update `DB_PASSWORD` and `JWT_SECRET` (at least 32 characters / 256 bits) in `backend/.env`. Never commit `.env` to Git.

## Start PostgreSQL (Docker Compose)

From `backend/`:
```powershell
docker compose up -d
```

This starts PostgreSQL 16 (`sfm-postgres`) on `localhost:5432` with database `smart_finance_manager`.

## Build, Test & Run

From `backend/`:
```powershell
.\mvnw.cmd clean test
.\mvnw.cmd spring-boot:run
```

The backend runs on `http://localhost:8080` with API prefix `/api/v1` and CORS configured for `http://localhost:5173`.

---

## Frontend Integration Notes (Authentication)

The existing React frontend (`src/services/apiClient.ts`) should attach the JWT token returned by `/auth/login` or `/auth/register` on protected requests using the `Authorization` header:

```text
Authorization: Bearer <JWT_TOKEN>
```

Example Axios request interceptor when integrating the frontend login flow:
```ts
apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem("sfm_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});
```

---

## REST API Documentation

### Health Check

#### `GET /api/v1/health` (Public)
Verifies application startup and PostgreSQL connectivity.

Response `200 OK`:
```json
{
  "status": "UP",
  "database": "smart_finance_manager",
  "dbCheck": "OK",
  "timestamp": "2026-12-12T09:32:36.656118Z"
}
```

---

### Module 1 — Authentication & Security

#### Token Invalidation Strategy (Logout)
- JWTs carry a unique `jti` (UUID) and expiration timestamp (`exp`), signed with HMAC-SHA256 (`JWT_SECRET`).
- `POST /api/v1/auth/logout` validates the current Bearer token and stores its `token_id` (`jti`) and SHA-256 `token_hash` (never the raw JWT) in PostgreSQL table `revoked_tokens`.
- `JwtAuthenticationFilter` checks `revoked_tokens` on every authenticated request and rejects revoked tokens with `401 Unauthorized`.

#### 1. Register User — `POST /api/v1/auth/register` (Public)

Request:
```json
{
  "fullName": "Chandru M",
  "email": "chandru@example.com",
  "password": "StrongPassword123!"
}
```

Response `201 Created`:
```json
{
  "token": "<JWT_TOKEN>",
  "tokenType": "Bearer",
  "expiresIn": 86400,
  "user": {
    "id": 1,
    "fullName": "Chandru M",
    "email": "chandru@example.com",
    "createdAt": "2026-12-12T09:35:00Z"
  }
}
```

Errors: `400 Bad Request` (validation error), `409 Conflict` (email already registered).

#### 2. Login — `POST /api/v1/auth/login` (Public)

Request:
```json
{
  "email": "chandru@example.com",
  "password": "StrongPassword123!"
}
```

Response `200 OK`:
```json
{
  "token": "<JWT_TOKEN>",
  "tokenType": "Bearer",
  "expiresIn": 86400,
  "user": {
    "id": 1,
    "fullName": "Chandru M",
    "email": "chandru@example.com",
    "createdAt": "2026-12-12T09:35:00Z"
  }
}
```

Errors: `400 Bad Request`, `401 Unauthorized` (`"Invalid email or password"`).

#### 3. Current Authenticated User — `GET /api/v1/auth/me` (Protected)

Header: `Authorization: Bearer <JWT_TOKEN>`

Response `200 OK`:
```json
{
  "id": 1,
  "fullName": "Chandru M",
  "email": "chandru@example.com",
  "createdAt": "2026-12-12T09:35:00Z"
}
```

Errors: `401 Unauthorized` (missing, invalid, expired, or revoked JWT).

#### 4. Logout — `POST /api/v1/auth/logout` (Protected)

Header: `Authorization: Bearer <JWT_TOKEN>`

Response `200 OK`:
```json
{
  "message": "Logged out successfully"
}
```

Errors: `401 Unauthorized` (missing, invalid, expired, or already revoked JWT).

---

### Module 2 — Transaction Management (Protected)

All `/api/v1/transactions/**` endpoints require `Authorization: Bearer <JWT_TOKEN>` and automatically scope data to the authenticated user.

#### 1. Create Transaction — `POST /api/v1/transactions`

If `category` is omitted or blank for an `EXPENSE`, `CategorisationService` auto-suggests a category from `title` and `description`. Frontend category aliases (e.g. `"Food"` -> `"Food & Dining"`, `"Bills"` -> `"Bills & Utilities"`) are normalized automatically.

Request:
```json
{
  "title": "Grocery Shopping",
  "amount": 2850.50,
  "type": "EXPENSE",
  "category": "Food",
  "transactionDate": "2026-12-03",
  "description": "Weekly groceries"
}
```

Response `201 Created`:
```json
{
  "id": 1,
  "title": "Grocery Shopping",
  "amount": 2850.50,
  "type": "EXPENSE",
  "category": "Food & Dining",
  "transactionDate": "2026-12-03",
  "description": "Weekly groceries",
  "createdAt": "2026-12-12T10:00:00Z",
  "updatedAt": "2026-12-12T10:00:00Z"
}
```

#### 2. List Transactions — `GET /api/v1/transactions`

Query parameters: `search`, `type` (`INCOME` | `EXPENSE`), `category`, `startDate` (`YYYY-MM-DD`), `endDate` (`YYYY-MM-DD`), `page` (default `0`), `size` (default `20`, max `100`), `sortBy` (`id`, `title`, `amount`, `type`, `category`, `transactionDate`, `createdAt`, `updatedAt`), `sortDir` (`asc` | `desc`).

#### 3. Transaction Summary — `GET /api/v1/transactions/summary`

Supports the same optional filter parameters (`search`, `type`, `category`, `startDate`, `endDate`) and returns aggregated `totalTransactions`, `totalIncome`, `totalExpenses`, and `netBalance`.

#### 4. Get, Update, Delete Transaction

- `GET /api/v1/transactions/{id}` (`200 OK`, `404 Not Found` if missing or owned by another user)
- `PUT /api/v1/transactions/{id}` (`200 OK`, `404 Not Found` if missing or owned by another user)
- `DELETE /api/v1/transactions/{id}` (`204 No Content`, `404 Not Found` if missing or owned by another user)

#### 5. Auto-Categorize & Supported Categories

- `POST /api/v1/transactions/categorize` — Preview rule-based expense categorization with confidence score and explanation
- `GET /api/v1/transactions/categories` — List supported expense and income categories

---

### Module 3 — Budget Management (Protected)

All `/api/v1/budgets/**` endpoints require `Authorization: Bearer <JWT_TOKEN>` and dynamically compute `spent`, `remaining`, `percentageUsed`, and `overBudget` from actual `EXPENSE` transactions in PostgreSQL (income transactions never count as expenses).

#### 1. List Budgets — `GET /api/v1/budgets`

Optional query parameters: `month` (`1`-`12`), `year` (`1900`-`2100`).

Response `200 OK`:
```json
[
  {
    "id": 1,
    "category": "Food & Dining",
    "monthlyLimit": 10000.00,
    "spent": 6470.00,
    "remaining": 3530.00,
    "percentageUsed": 64.70,
    "overBudget": false,
    "month": 12,
    "year": 2026,
    "color": "#8b7cf6",
    "createdAt": "2026-12-12T10:30:00Z",
    "updatedAt": "2026-12-12T10:30:00Z"
  }
]
```

#### 2. Get Budget by ID — `GET /api/v1/budgets/{id}`

Returns `200 OK` with dynamically calculated spending metrics, or `404 Not Found` if missing or owned by another user.

#### 3. Create Budget — `POST /api/v1/budgets`

Request (`month` and `year` default to the current month/year if omitted; category aliases like `"Food"` normalize to `"Food & Dining"`):
```json
{
  "category": "Food",
  "monthlyLimit": 10000.00,
  "month": 12,
  "year": 2026
}
```

Returns `201 Created`, or `409 Conflict` if a budget already exists for that user, category, month, and year.

#### 4. Update & Delete Budget

- `PUT /api/v1/budgets/{id}` (`200 OK`, `404 Not Found` if missing/not owned, `409 Conflict` on duplicate period/category)
- `DELETE /api/v1/budgets/{id}` (`204 No Content`, `404 Not Found` if missing/not owned)

---

### Module 4 — Savings Goals & Contributions (Protected)

All `/api/v1/goals/**` endpoints require `Authorization: Bearer <JWT_TOKEN>` and scope goals and contributions strictly to the authenticated user. `savedAmount` is always synchronized from `goal_contributions` in PostgreSQL, and goals automatically transition between `ACTIVE` and `COMPLETED` when `savedAmount` reaches or drops below `targetAmount`.

#### 1. Goals CRUD

- `GET /api/v1/goals` (optional `status` query param: `ACTIVE`, `COMPLETED`, `CANCELLED`)
- `POST /api/v1/goals` (`201 Created`)
- `GET /api/v1/goals/{id}` (`200 OK`, `404 Not Found` if missing/not owned)
- `PUT /api/v1/goals/{id}` (`200 OK`, supports updating target, name, target date, and status)
- `DELETE /api/v1/goals/{id}` (`204 No Content`, deletes goal and its contribution history)

Example goal response:
```json
{
  "id": 1,
  "goalName": "Emergency fund",
  "targetAmount": 100000.00,
  "savedAmount": 62000.00,
  "remainingAmount": 38000.00,
  "progressPercentage": 62.00,
  "targetDate": "2027-06-30",
  "status": "ACTIVE",
  "createdAt": "2026-12-12T10:35:00Z",
  "updatedAt": "2026-12-12T10:35:00Z"
}
```

#### 2. Goal Contributions

- `POST /api/v1/goals/{id}/contributions` (`201 Created`, blocked for `CANCELLED` goals)
- `GET /api/v1/goals/{id}/contributions` (`200 OK`, ordered by `contributionDate` descending)
- `PUT /api/v1/goals/{id}/contributions/{contributionId}` (`200 OK`, recalculates `savedAmount` and `status`)
- `DELETE /api/v1/goals/{id}/contributions/{contributionId}` (`204 No Content`, recalculates `savedAmount` and `status`)

---

### Module 5 — Financial Business Logic, Settings & Notifications (Protected)

All `/api/v1/settings/**` and `/api/v1/notifications/**` endpoints require `Authorization: Bearer <JWT_TOKEN>` and operate strictly on the authenticated user's data.

#### 1. Budget Settings & Financial Evaluation

- `GET /api/v1/settings/budget` — Retrieve user budget settings and live financial evaluation (`remainingBalance = totalIncome - totalExpenses`, `plannedSpendableAmount = max(totalIncome - savingsGoal, 0)` with validation warning if savings goal exceeds income)
- `PUT /api/v1/settings/budget` — Configure `savingsGoalType` (`FIXED_AMOUNT` / `FIXED` or `PERCENTAGE`), `savingsGoalAmount`, `savingsGoalPercentage`, independent `spendingWarningThreshold`, `minimumSavingsFloor`, and `periodType` (`MONTHLY`, `WEEKLY`, `YEARLY`)
- `POST /api/v1/settings/budget/reset` — Reset budget settings to defaults and clear persisted `AlertState` records (`?resetSettings=false` clears alert states only)

#### 2. User Preferences

- `GET /api/v1/settings/preferences` — Retrieve user preferences (`currency`, `notificationsEnabled`, `appearance`)
- `PUT /api/v1/settings/preferences` — Update currency, notification delivery preference, and appearance

#### 3. Notifications & Alert Consistency

- `GET /api/v1/notifications` — List user notifications (optional `?unreadOnly=true|false`)
- `GET /api/v1/notifications/unread-count` — Retrieve unread notification count
- `PATCH /api/v1/notifications/{id}/read` — Mark a notification as read
- `PATCH /api/v1/notifications/read-all` — Mark all unread notifications for the user as read

`FinancialEvaluationService` runs transactionally on transaction create, update, and delete against the transaction's period window (`MONTHLY`, `WEEKLY`, `YEARLY`), maintaining duplicate-free per-period `AlertState` rows in PostgreSQL.

---

### Module 6 — Dashboard & Financial Analytics (Protected)

All `/api/v1/dashboard/**` and `/api/v1/analytics/**` endpoints require `Authorization: Bearer <JWT_TOKEN>` and derive metrics exclusively from the authenticated user's PostgreSQL data using `TransactionService`, `BudgetService`, `SavingsGoalService`, `FinancialEvaluationService`, and `NotificationService`.

#### 1. Dashboard Summary — `GET /api/v1/dashboard/summary`

Response `200 OK`:
```json
{
  "totalIncome": 110000.00,
  "totalExpenses": 10000.00,
  "remainingBalance": 100000.00,
  "plannedSpendableAmount": 45000.00,
  "totalSavingsGoal": 15000.00,
  "currentMonthIncome": 60000.00,
  "currentMonthExpenses": 6000.00,
  "currentMonthRemainingBalance": 54000.00,
  "activeBudgetCount": 2,
  "activeSavingsGoalsCount": 1,
  "unreadNotificationCount": 1,
  "savingsGoalExceedsIncome": false,
  "spendingWarningTriggered": true,
  "savingsFloorTriggered": false,
  "budgets": [
    {
      "id": 1,
      "category": "Food & Dining",
      "monthlyLimit": 3000.00,
      "spent": 3500.00,
      "remaining": -500.00,
      "percentageUsed": 116.67,
      "overBudget": true,
      "month": 12,
      "year": 2026,
      "color": "#8b7cf6"
    }
  ],
  "savingsGoals": [
    {
      "id": 1,
      "goalName": "Emergency fund",
      "targetAmount": 100000.00,
      "savedAmount": 40000.00,
      "remainingAmount": 60000.00,
      "progressPercentage": 40.00,
      "targetDate": "2027-06-30",
      "status": "ACTIVE"
    }
  ],
  "recentTransactions": []
}
```

#### 2. Analytics Overview — `GET /api/v1/analytics/overview`

Optional query params: `startDate`, `endDate`, `month`, `year` (defaults to current month vs previous month).

Response `200 OK`:
```json
{
  "periodStart": "2026-12-01",
  "periodEnd": "2026-12-31",
  "previousPeriodStart": "2026-11-01",
  "previousPeriodEnd": "2026-11-30",
  "totalIncome": 80000.00,
  "totalExpenses": 20000.00,
  "netCashFlow": 60000.00,
  "savingsRate": 75.00,
  "transactionCount": 4,
  "previousPeriodIncome": 50000.00,
  "previousPeriodExpenses": 20000.00,
  "previousPeriodNetCashFlow": 30000.00,
  "previousPeriodSavingsRate": 60.00,
  "incomeChangePercentage": 60.00,
  "expenseChangePercentage": 0.00,
  "netCashFlowChangePercentage": 100.00,
  "allTimeIncome": 130000.00,
  "allTimeExpenses": 40000.00,
  "allTimeNetCashFlow": 90000.00,
  "topExpenseCategories": []
}
```

#### 3. Monthly Trends — `GET /api/v1/analytics/monthly`

Optional query params: `year`, `months` (default `6`, range `1`-`24`), `startDate`, `endDate`.

Response `200 OK`:
```json
[
  {
    "year": 2026,
    "month": 11,
    "monthLabel": "Nov",
    "periodKey": "2026-11",
    "income": 50000.00,
    "expenses": 20000.00,
    "netSavings": 30000.00,
    "savingsRate": 60.00
  },
  {
    "year": 2026,
    "month": 12,
    "monthLabel": "Dec",
    "periodKey": "2026-12",
    "income": 80000.00,
    "expenses": 20000.00,
    "netSavings": 60000.00,
    "savingsRate": 75.00
  }
]
```

#### 4. Category Breakdown — `GET /api/v1/analytics/categories`

Optional query params: `startDate`, `endDate`, `month`, `year` (aggregates `EXPENSE` transactions only).

Response `200 OK`:
```json
{
  "periodStart": "2026-12-01",
  "periodEnd": "2026-12-31",
  "totalExpenses": 20000.00,
  "categories": [
    {
      "category": "Food & Dining",
      "amount": 10000.00,
      "percentage": 50.00,
      "transactionCount": 1,
      "color": "#8b7cf6"
    }
  ]
}
```

#### 5. Cash Flow — `GET /api/v1/analytics/cashflow`

Optional query params: `startDate`, `endDate`, `month`, `year`, `months` (default `6`).

Response `200 OK`:
```json
{
  "periodStart": "2026-11-01",
  "periodEnd": "2026-12-31",
  "previousPeriodStart": "2026-09-01",
  "previousPeriodEnd": "2026-10-31",
  "totalInflow": 130000.00,
  "totalOutflow": 40000.00,
  "netCashFlow": 90000.00,
  "savingsRate": 69.23,
  "previousInflow": 0.00,
  "previousOutflow": 0.00,
  "previousNetCashFlow": 0.00,
  "monthlyCashFlow": []
}
```
