# SpendWise — MERN Stack Expense Tracker

A modern, responsive full-stack personal finance and expense tracking web application built with **MongoDB**, **Express.js**, **React (Vite)**, **Node.js**, **Tailwind CSS**, **Recharts**, and **Lucide React**.

---

## Features

- **JWT Authentication & Security**
  - User registration, login, logout, profile updates, and password changes
  - Passwords hashed with `bcryptjs`
  - Strict per-user data isolation on every MongoDB query
  - Protected frontend routes and Axios JWT interceptor with automatic session-expiry handling
- **Executive Dashboard**
  - Live **Total Balance**, **Total Income**, **Total Expenses**, and **Monthly Savings** (with savings rate)
  - Budget progress snapshot with over-budget and near-limit (≥80%) alert banners
  - **Monthly Expense Overview** area chart
  - **Income vs. Expense** comparison bar chart
  - **Category-wise Expense** interactive donut chart
  - **Recent Transactions** table with inline edit & delete confirmation
- **Expense & Income Management**
  - Full CRUD backed by MongoDB (add, edit, delete, view all)
  - Real-time debounced **search** across titles, descriptions, categories, and payment methods
  - **Filter** by type, category, payment method, date range, and min/max amount
  - Sort by newest, oldest, highest amount, or lowest amount + server-side pagination
  - One-click **CSV Export** of the current filtered view
  - 8 default categories: `Food`, `Shopping`, `Education`, `Travel`, `Entertainment`, `Bills`, `Healthcare`, `Other` (plus income categories: `Salary`, `Freelance`, `Investment`, `Bonus`)
- **Interactive Analytics Page**
  - Adjustable 3-, 6-, or 12-month window
  - Monthly spending trends line chart (Spending, Income, Savings)
  - Weekly spending overview (last 7 days)
  - Income vs. Expense comparison
  - Category-wise breakdown & payment method distribution
  - Monthly category summary table
- **Monthly Budget Management**
  - Set or update a spending target for any month/year
  - Live calculation of total spent, remaining budget, and usage percentage
  - Instant warning banners when spending approaches or exceeds the budget
  - Top spending drivers relative to the budget + Budget History table
- **Modern UI/UX**
  - Fully responsive desktop, tablet, and mobile layout with collapsible sidebar drawer
  - **Light & Dark mode** (persisted in `localStorage`)
  - Reusable components, smooth transitions, loading indicators, error banners with retry, toast notifications, confirmation modals, and helpful empty states

---

## Project Structure

```text
SpendWise/
├── .gitignore
├── README.md
├── backend/
│   ├── .env.example
│   ├── package.json
│   ├── server.js
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── budgetController.js
│   │   ├── dashboardController.js
│   │   └── transactionController.js
│   ├── middleware/
│   │   ├── authMiddleware.js
│   │   └── errorMiddleware.js
│   ├── models/
│   │   ├── Budget.js
│   │   ├── Transaction.js
│   │   └── User.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── budgetRoutes.js
│   │   ├── dashboardRoutes.js
│   │   └── transactionRoutes.js
│   └── utils/
│       ├── constants.js
│       └── generateToken.js
└── frontend/
    ├── .env.example
    ├── index.html
    ├── package.json
    ├── postcss.config.js
    ├── tailwind.config.js
    ├── vite.config.js
    └── src/
        ├── App.jsx
        ├── main.jsx
        ├── index.css
        ├── assets/
        │   └── logo.svg
        ├── components/
        │   ├── charts/
        │   ├── common/
        │   ├── layout/
        │   └── transactions/
        ├── context/
        ├── hooks/
        ├── pages/
        ├── services/
        └── utils/
```

---

## Prerequisites

- **Node.js** v18 or higher (recommended v20+)
- **npm** v9 or higher
- **MongoDB** (either [MongoDB Community Server](https://www.mongodb.com/try/download/community) running locally, or a free [MongoDB Atlas](https://www.mongodb.com/atlas) cloud cluster)

---

## Installation & Setup

### 1. Install Backend Dependencies

```bash
cd SpendWise/backend
npm install
```

### 2. Configure Backend Environment Variables

Copy `.env.example` to `.env` (a local `.env` is already included for development):

```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://127.0.0.1:27017/spendwise
JWT_SECRET=your_long_random_secret_key_here
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```

> **Using MongoDB Atlas?** Replace `MONGO_URI` with your Atlas connection string:
> `mongodb+srv://<username>:<password>@<cluster>.mongodb.net/spendwise?retryWrites=true&w=majority`

### 3. Install Frontend Dependencies

```bash
cd ../frontend
npm install
```

### 4. Configure Frontend Environment Variables

Verify `frontend/.env` points to your backend API:

```env
VITE_API_URL=http://localhost:5000/api
```

---

## Running the Application

Open two terminals:

**Terminal 1 — Start the Backend API**
```bash
cd SpendWise/backend
npm run dev
```
The API runs on `http://localhost:5000` (health check: `GET http://localhost:5000/api/health`).

**Terminal 2 — Start the Frontend App**
```bash
cd SpendWise/frontend
npm run dev
```
Open `http://localhost:5173` in your browser. Register a new account and start tracking!

---

## REST API Reference

All private endpoints require the header:
```http
Authorization: Bearer <your_jwt_token>
```

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| `GET` | `/api/health` | Public | API health check |
| `POST` | `/api/auth/register` | Public | Register a new user |
| `POST` | `/api/auth/login` | Public | Login & receive JWT token |
| `GET` | `/api/auth/profile` | Private | Get logged-in user profile |
| `PUT` | `/api/auth/profile` | Private | Update name, currency, or password |
| `POST` | `/api/transactions` | Private | Create a new income/expense |
| `GET` | `/api/transactions` | Private | List transactions (`search`, `type`, `category`, `paymentMethod`, `startDate`, `endDate`, `minAmount`, `maxAmount`, `sort`, `page`, `limit`) |
| `GET` | `/api/transactions/:id` | Private | Get a single transaction |
| `PUT` | `/api/transactions/:id` | Private | Update a transaction |
| `DELETE` | `/api/transactions/:id` | Private | Delete a transaction |
| `GET` | `/api/dashboard/stats` | Private | Get KPIs, trends, weekly overview, category breakdown, recent transactions (`month`, `year`, `months`) |
| `POST` | `/api/budget` | Private | Create or update monthly budget (`month`, `year`, `amount`, `notes`) |
| `GET` | `/api/budget` | Private | Retrieve monthly budget & live spending (`month`, `year`) |
| `GET` | `/api/budget/history` | Private | Get past months' budgets vs. actual spend |

---

## Testing the APIs with cURL / Postman

1. **Register a user:**
   ```bash
   curl -X POST http://localhost:5000/api/auth/register \
     -H "Content-Type: application/json" \
     -d '{"name":"Alex Demo","email":"alex@example.com","password":"password123","currency":"USD"}'
   ```
2. **Copy the `token` from the response, then create a transaction:**
   ```bash
   curl -X POST http://localhost:5000/api/transactions \
     -H "Content-Type: application/json" \
     -H "Authorization: Bearer <TOKEN>" \
     -d '{"title":"Grocery Store","amount":84.50,"type":"expense","category":"Food","paymentMethod":"Debit Card","date":"2027-01-01","description":"Weekly groceries"}'
   ```
3. **Set a monthly budget:**
   ```bash
   curl -X POST http://localhost:5000/api/budget \
     -H "Content-Type: application/json" \
     -H "Authorization: Bearer <TOKEN>" \
     -d '{"month":1,"year":2027,"amount":2000,"notes":"Monthly spending target"}'
   ```
4. **Fetch dashboard stats:**
   ```bash
   curl "http://localhost:5000/api/dashboard/stats?month=1&year=2027" \
     -H "Authorization: Bearer <TOKEN>"
   ```

---

## Deployment Guide

### 1. Database — MongoDB Atlas
1. Create a free M0 cluster on [MongoDB Atlas](https://www.mongodb.com/atlas).
2. Add a database user and allow network access (`0.0.0.0/0` or your host IP).
3. Copy your connection string (`mongodb+srv://...`).

### 2. Backend — Render / Railway
1. Push the project to GitHub.
2. Create a new **Web Service** pointing to the `backend/` root directory.
3. Build command: `npm install`
4. Start command: `npm start`
5. Set environment variables:
   - `NODE_ENV=production`
   - `PORT=5000` (or leave default provided by platform)
   - `MONGO_URI=<your-atlas-uri>`
   - `JWT_SECRET=<strong-random-32+-char-secret>`
   - `JWT_EXPIRES_IN=7d`
   - `CLIENT_URL=<your-deployed-frontend-url>`

### 3. Frontend — Vercel / Netlify
1. Import the repository and set the root directory to `frontend/`.
2. Build command: `npm run build`
3. Output directory: `dist`
4. Set environment variable:
   - `VITE_API_URL=https://<your-backend-url>/api`
5. Add a SPA rewrite rule (so refreshing `/dashboard`, `/transactions`, etc. works):
   - **Vercel:** Create `frontend/vercel.json`:
     ```json
     { "rewrites": [{ "source": "/(.*)", "destination": "/" }] }
     ```
   - **Netlify:** Create `frontend/public/_redirects`:
     ```text
     /* /index.html 200
     ```

---

## License

MIT License — free for personal and educational use.
