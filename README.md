# Smart Finance Manager — React Frontend

A responsive personal finance dashboard built with React, TypeScript and Vite. This frontend currently runs in local demo mode with browser `localStorage`, and is structured to connect to a Spring Boot REST API later.

## Features
- Dashboard with balance, income, expenses, cash-flow chart and spending breakdown
- Transaction list with search, type filter, add, edit and delete
- Monthly category budgets
- Savings goals with contributions
- Analytics and export-to-print
- Notifications and settings screens
- Responsive sidebar and mobile layout
- Central Axios API client and proposed endpoint constants

## Requirements
- Node.js LTS
- npm

## Run locally
```bash
npm install
npm run dev
```
Open the URL printed by Vite (usually http://localhost:5173).

## Production build
```bash
npm run build
npm run preview
```

## Demo data
The app starts with sample December 2026 data. Transactions, budgets and goals are saved in this browser's localStorage under:
- `sfm_transactions`
- `sfm_budgets`
- `sfm_goals`

Clear those keys in browser storage to restore the initial sample data.

## Spring Boot integration
Copy `.env.example` to `.env` and set:
```env
VITE_API_BASE_URL=http://localhost:8080/api/v1
VITE_USE_MOCKS=false
```
The API client is in `src/services/apiClient.ts`; proposed endpoint names are in `src/services/endpoints.ts`. These routes and DTOs are a starting contract only—confirm them with the backend team before integration. Replace context mock operations with API service calls feature by feature.

Suggested architecture:
`React UI → Axios REST client → Spring Boot controllers/services → PostgreSQL`

The frontend must not connect directly to PostgreSQL. Authentication, authorization and financial calculations must be enforced by the backend. For production browser authentication, coordinate secure HttpOnly cookie handling with the backend team.

## Project structure
```text
src/
  app/                 App shell, routes and feature screens
  mocks/               Demo seed data
  services/             Axios client and endpoint constants
  store/                Finance context and local demo persistence
  styles/               Global responsive styles
  types/                Shared TypeScript models
  utils/                Currency and date formatting
```

## Notes / limitations
- The login and registration pages are not included in this first frontend delivery; authentication should be added when the Spring Security contract is agreed.
- The sample dashboard chart and spending breakdown include illustrative chart data. Transaction totals, tables, budgets and goals use the local demo store.
- Currency preference is currently a UI preference; amounts are formatted in INR.
- No real financial account or bank connection is implemented.
