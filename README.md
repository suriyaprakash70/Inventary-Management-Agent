# StockPilot — Inventory Management Agent

A full-stack inventory management web app for monitoring stock levels, tracking stock in/out movements, and getting low-stock alerts. Built with a React (Vite) frontend and a Node.js/Express backend.

## What's included

- **Animated login & register pages** — a warehouse-themed split-screen with a sweeping scan-line, glowing crate racks, and a live "units tracked" counter.
- **Dashboard** — total products, units in stock, inventory value, low-stock and out-of-stock counts, a lowest-stock-levels bar chart, a units-by-category pie chart, and a recent-movements table.
- **Products** — full CRUD (add, edit, delete, search) for every SKU, with category, unit price, supplier, and a configurable low-stock threshold.
- **Stock Log** — record Stock In / Stock Out movements against any product, with automatic quantity updates and a full history log.
- **Alerts** — dedicated views for out-of-stock and low-stock products.
- **Auth** — JWT-based register/login. The first account created becomes the `admin`; subsequent accounts are `staff`.

## Tech stack

- **Frontend:** React 18, Vite, React Router, Axios, Recharts
- **Backend:** Node.js, Express, JSON Web Tokens (jsonwebtoken), bcryptjs
- **Data storage:** a simple JSON file (`backend/data/db.json`) — no database server to install. Swap in a real database later if you outgrow it (see "Going further" below).

## Project structure

```
inventory-app/
├── backend/
│   ├── server.js            # Express app entry point
│   ├── seed.js               # Optional: populates 10 sample products
│   ├── middleware/auth.js    # JWT verification middleware
│   ├── routes/
│   │   ├── auth.js           # /api/auth/register, /login, /me
│   │   ├── products.js       # /api/products (CRUD)
│   │   ├── stock.js          # /api/stock (record movements)
│   │   └── dashboard.js      # /api/dashboard/summary, /alerts
│   ├── utils/db.js           # JSON file read/write helpers
│   ├── data/db.json          # Data file (auto-created)
│   └── .env.example
└── frontend/
    ├── src/
    │   ├── pages/             # Login, Register, Dashboard, Products, StockTransactions, Alerts
    │   ├── components/        # DashboardLayout, Modal, StatCard, ProtectedRoute
    │   ├── context/            # AuthContext
    │   └── api/axios.js        # Axios instance with JWT header injection
    └── vite.config.js          # Dev server proxy → backend on :5000
```

## Setup

### 1. Backend

```bash
cd backend
npm install
cp .env.example .env      # edit JWT_SECRET if you like
node seed.js               # optional: adds 10 sample products
npm start                  # runs on http://localhost:5000
```

For auto-restart on changes during development: `npm run dev` (requires the `nodemon` devDependency, already listed).

### 2. Frontend

Open a second terminal:

```bash
cd frontend
npm install
npm run dev                 # runs on http://localhost:5173
```

The Vite dev server proxies `/api/*` requests to `http://localhost:5000`, so just open **http://localhost:5173** in your browser.

### 3. Create your account

Go to the Register page, create the first account (it becomes `admin`), and you'll land on the dashboard. If you ran `seed.js`, you'll already have 10 sample products to explore.

## Building for production

```bash
cd frontend
npm run build      # outputs static files to frontend/dist
```

Serve `frontend/dist` with any static host (Nginx, Vercel, Netlify, etc.), and deploy `backend/` to any Node host (Render, Railway, a VPS, etc.). Set `JWT_SECRET` to a long random value and `PORT` as needed via environment variables in production — don't rely on the `.env.example` defaults.

## Deploying (Vercel + a separate backend host)

This app is two independent pieces, so deploy them as two separate services:

### Frontend → Vercel

1. Push this repo to GitHub.
2. In Vercel, create a new project from the repo and set **Root Directory** to `frontend`. (This matters — without it, Vercel tries to build from the repo root, finds no framework there, and the build fails.)
3. Vercel will pick up `frontend/vercel.json`, which sets the build command, output directory, and a rewrite so client-side routing (React Router) works on refresh/deep links.
4. Add an environment variable in the Vercel project: `VITE_API_URL` = the URL of your deployed backend, e.g. `https://your-backend.onrender.com/api`.
5. Deploy.

### Backend → Render, Railway, Fly.io, or a VPS

The backend is a long-running Express server with local JSON-file storage — it needs a host that runs a persistent Node process, not a serverless one. Vercel's serverless functions have an ephemeral/read-only filesystem, so `data/db.json` writes wouldn't survive a cold start there.

1. Deploy the `backend/` folder to Render/Railway/Fly (each has a "New Web Service from a Git repo" flow — point it at the `backend` subdirectory).
2. Set environment variables: `JWT_SECRET` (a long random string) and `PORT` (most hosts set this for you automatically).
3. Start command: `npm start`. Optionally run `node seed.js` once (via a one-off job/shell) to pre-populate sample products.
4. Note the deployed URL and use it as `VITE_API_URL` above.

### Why not put both on Vercel?

You can, but it requires two changes this project doesn't have out of the box: converting the Express routes into individual Vercel serverless functions under an `api/` directory, and replacing the JSON-file storage with a real hosted database (Vercel Postgres, MongoDB Atlas, etc.), since serverless functions can't reliably persist writes to disk between invocations. Ask if you'd like help making that conversion.



- **Swap the JSON file for a real database** (Postgres, MongoDB) once you have multiple concurrent users — the `utils/db.js` module is the only place that touches storage, so it's a small, contained change.
- **Role-based permissions** — `role` (`admin`/`staff`) is already on each user; you can restrict product deletion or stock edits to admins only.
- **Email/Slack alerts** — the `/api/dashboard/alerts` endpoint already computes low-stock and out-of-stock lists; wire it to a cron job or webhook to notify your team automatically.
- **Barcode scanning** — pair the Stock Log form with a barcode-scanner input (most USB scanners type-and-enter like a keyboard) for faster warehouse use.
