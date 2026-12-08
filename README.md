# SwiftParcel — Courier Booking & Tracking System

**Course:** ITUE301 · Open-Book Practical Examination (Set A)  
**Institution:** CSPIT, CHARUSAT  

SwiftParcel is a full-stack courier booking, tracking, and hub management platform built with **React (Vite)**, **Express.js**, and **MongoDB (Mongoose)**.

---

## Project Structure

```text
├── backend/
│   ├── events/
│   │   └── parcelEvents.js            # Custom EventEmitter singleton
│   ├── listeners/
│   │   └── notificationListener.js    # Async 2s SMS notification listener
│   ├── middleware/
│   │   ├── authGuard.js               # JWT Bearer verification
│   │   ├── authorize.js               # Role-based access control
│   │   ├── errorHandler.js            # Mongoose & global JSON error handler
│   │   ├── notFound.js                # 404 JSON handler
│   │   ├── requestLogger.js           # Global request timing logger
│   │   └── validateParcel.js          # Pre-DB POST /parcels payload validator
│   ├── models/
│   │   ├── Customer.js
│   │   ├── Hub.js
│   │   └── Parcel.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── hubRoutes.js
│   │   └── parcelRoutes.js
│   ├── utils/
│   │   └── cache.js                   # node-cache instance (60s TTL)
│   ├── .env.example
│   ├── package.json
│   ├── seed.js                        # Seeds hubs + sample customer & agent
│   └── server.js                      # Entry point (node server.js / npm start)
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── NavBar.jsx
│   │   │   ├── ParcelCard.jsx
│   │   │   └── ProtectedRoute.jsx
│   │   ├── context/
│   │   │   └── AuthContext.jsx
│   │   ├── pages/
│   │   │   ├── AgentPanel.jsx         # Lazy-loaded with React.lazy + Suspense
│   │   │   ├── BookParcelPage.jsx
│   │   │   ├── LoginPage.jsx
│   │   │   └── MyParcelsPage.jsx
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── .env.example
├── .gitignore
└── README.md
```

---

## MongoDB Setup & Seeding

1. Ensure MongoDB Community Server is running locally on `mongodb://127.0.0.1:27017` (or configure an Atlas connection string).
2. Create `backend/.env` from `backend/.env.example`:
   ```env
   PORT=5000
   MONGO_URI=mongodb://127.0.0.1:27017/swiftparcel
   JWT_SECRET=your_jwt_secret_here
   ```
3. Seed initial hubs (4 hubs, including 1 with `isOperational: false`) and demo accounts:
   ```bash
   cd backend
   npm install
   npm run seed
   ```
   Seeded demo credentials:
   - **Customer:** `preet@swiftparcel.in` / `password123` (`role: "customer"`)
   - **Agent:** `agent@swiftparcel.in` / `agent123` (`role: "agent"`)

---

## How to Run

### 1. Backend
```bash
cd backend
npm install
npm start       # or: node server.js
```
The API server listens on `http://localhost:5000` (base path `/api/v1`).

### 2. Frontend
Create `frontend/.env` from `frontend/.env.example`:
```env
VITE_API_URL=http://localhost:5000/api/v1
```
Start the Vite development server:
```bash
cd frontend
npm install
npm run dev
```
The React app runs at `http://localhost:5173`.

---

## Task 2: Lazy Loading Bundle-Size Measurement

`AgentPanel` is loaded via `React.lazy(() => import('./pages/AgentPanel'))` inside `<Suspense fallback={...}>`.

| Build Configuration | Main JS Bundle File | Main JS Bundle Size | Separate `AgentPanel` Chunk |
| --- | --- | --- | --- |
| **Before lazy loading** | `dist/assets/index-CYmpxMNG.js` | **178.77 kB** (gzip: 57.38 kB) | None (bundled into main JS) |
| **After lazy loading** | `dist/assets/index-GKGtq0wd.js` | **177.76 kB** (gzip: 57.44 kB) | `dist/assets/AgentPanel-BCYa_GQq.js` (**2.30 kB**, gzip: 1.08 kB) |

---

## Task 3: Richardson Maturity Model Level

The SwiftParcel API reaches **Level 2** of the Richardson Maturity Model.  
It models distinct domain resources (`/api/v1/auth`, `/api/v1/hubs`, `/api/v1/parcels`), uses appropriate HTTP verbs (`GET`, `POST`, `PATCH`) for state retrieval and mutations, and returns standard HTTP status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`), without implementing Level 3 HATEOAS hypermedia controls.

---

## Task 5: Cache Response-Time Evidence (`GET /api/v1/hubs`)

Measured against the running Express + MongoDB server (`node-cache` TTL = 60 seconds, cache key `hubs:all`, invalidated on `PATCH /api/v1/hubs/:id`):

| Trial | `X-Cache: MISS` (ms) | `X-Cache: HIT` (ms) |
| --- | --- | --- |
| Trial 1 | 12.95 ms | 1.31 ms |
| Trial 2 | 3.79 ms | 0.83 ms |
| Trial 3 | 2.99 ms | 0.75 ms |
| **Average** | **6.58 ms** | **0.96 ms** |

**Interpretation:** Serving `GET /api/v1/hubs` from in-memory `node-cache` eliminates MongoDB query execution and network serialization overhead, reducing average response latency by ~85% (from 6.58 ms on a MISS to 0.96 ms on a HIT).

---

## Task 5: Scaling Analysis (3 Instances Behind a Load Balancer)

Running 3 backend instances behind a load balancer breaks both `node-cache` and the in-process `EventEmitter` because they store state inside each individual Node process rather than keeping the service stateless. With `node-cache`, an agent's `PATCH /api/v1/hubs/:id` call only deletes `'hubs:all'` on the single instance that receives that request, leaving the other two instances serving stale hub data until their 60 s TTL expires; similarly, an in-process `EventEmitter` only executes listeners inside the originating process and loses pending notifications if that instance restarts. To adhere to stateless service design, replace `node-cache` with a centralized **Redis** cache (providing shared reads and atomic invalidation across all instances) and replace the in-process `EventEmitter` with a durable distributed message queue such as **BullMQ (backed by Redis)** or **RabbitMQ** so background workers process SMS notifications reliably regardless of which instance accepted the booking.
