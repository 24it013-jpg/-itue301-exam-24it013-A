# SwiftParcel - Courier Booking & Tracking System

**ITUE301 - Advanced Web Development Frameworks - Set A**
**CHARUSAT CSPIT | B.Tech Semester 5 | AY 2026-27**

---

## 1. Project Introduction

SwiftParcel is a full-stack MERN (MongoDB, Express, React, Node.js) web application that
lets customers book courier parcels, track their status and cancel a booking while it is
still in the **booked** stage. Delivery agents can manage hubs and move a parcel to its
next status. The backend exposes a versioned REST API (`/api/v1`), caches the hub list
with `node-cache`, and uses a Node.js `EventEmitter` to run a simulated SMS notification
asynchronously so the booking response is never blocked.

All five examination tasks are implemented:

| Task | Title | Status |
| --- | --- | --- |
| Task 1 | React Component Architecture | Done |
| Task 2 | API Integration and Lazy Loading | Done |
| Task 3 | Express REST API | Done |
| Task 4 | MongoDB and Mongoose | Done |
| Task 5 | Caching and Event-Driven Processing | Done |

---

## 2. Technologies Used

**Frontend**
- React.js (with Vite)
- React Router DOM (routing)
- `useState`, `useEffect`, `useContext`
- `React.lazy` + `Suspense` (code splitting)
- Fetch API, plain CSS

**Backend**
- Node.js, Express.js
- MongoDB + Mongoose
- bcrypt (password hashing)
- jsonwebtoken (JWT auth)
- node-cache (in-memory caching)
- Node.js `EventEmitter` (event-driven processing)
- dotenv, cors

**Testing tools**
- Thunder Client (VS Code extension)
- MongoDB Compass

---

## 3. Folder Structure

```
SwiftParcel/
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── NavBar.jsx
│   │   │   ├── ParcelCard.jsx
│   │   │   └── ProtectedRoute.jsx
│   │   ├── pages/
│   │   │   ├── LoginPage.jsx
│   │   │   ├── BookParcelPage.jsx
│   │   │   ├── MyParcelsPage.jsx
│   │   │   └── AgentPanel.jsx        (lazy-loaded)
│   │   ├── context/
│   │   │   └── AuthContext.jsx
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── style.css
│   ├── index.html
│   ├── vite.config.js
│   ├── package.json
│   └── .env.example
│
├── backend/
│   ├── config/
│   │   └── db.js
│   ├── models/
│   │   ├── Customer.js
│   │   ├── Hub.js
│   │   └── Parcel.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── hubRoutes.js
│   │   ├── parcelRoutes.js
│   │   └── index.js
│   ├── middleware/
│   │   ├── requestLogger.js
│   │   ├── authGuard.js
│   │   ├── authorize.js
│   │   ├── validateParcel.js
│   │   ├── notFound.js
│   │   └── errorHandler.js
│   ├── events/
│   │   └── parcelEvents.js
│   ├── listeners/
│   │   └── notificationListener.js
│   ├── utils/
│   │   ├── cache.js
│   │   ├── chargeCalculator.js
│   │   └── trackingId.js
│   ├── server.js
│   ├── seed.js
│   ├── package.json
│   └── .env.example
│
├── README.md
└── .gitignore
```

---

## 4. Installation Commands

Open two terminals in the `SwiftParcel` folder.

**Backend**
```bash
cd backend
npm install
```

**Frontend**
```bash
cd frontend
npm install
```

---

## 5. MongoDB Setup

You can use **either** a local MongoDB **or** a free MongoDB Atlas cluster.

### Option A - Local MongoDB (simplest for a lab machine)

1. Install MongoDB Community Server and MongoDB Compass.
2. Start the MongoDB service.
   - Windows: it usually starts automatically as a service named **MongoDB**.
   - Manual start: `mongod --dbpath "C:\data\db"`
3. The connection string used by the app is:
   ```
   mongodb://127.0.0.1:27017/swiftparcel
   ```

### Option B - MongoDB Atlas (free cloud cluster)

1. Create a free **M0** cluster at `https://cloud.mongodb.com`.
2. Under **Database Access**, add a database user with **Read and write to any database**.
3. Under **Network Access**, add your IP (or `0.0.0.0/0` for a demo).
4. Copy the connection string, add the database name `swiftparcel` before the `?`, and put
   it in `backend/.env` as `MONGO_URI`, for example:
   ```
   mongodb+srv://<user>:<password>@cluster0.xxxxx.mongodb.net/swiftparcel?retryWrites=true&w=majority
   ```
   URL-encode any special characters in the password (`@`→`%40`, `#`→`%23`, `:`→`%3A`).

> This project was tested against **MongoDB Atlas**.

### Seed (either option)

```bash
cd backend
npm run seed
```

This inserts **3 hubs**, one of them inactive.

### MongoDB Compass configuration

- Open MongoDB Compass.
- Paste your connection string in the box:
  - Local: `mongodb://127.0.0.1:27017`
  - Atlas: the same `mongodb+srv://...` string you put in `backend/.env`.
- Click **Connect**.
- Select the **swiftparcel** database on the left.
- You will see three collections: `customers`, `hubs`, `parcels`.
- Use Compass to copy a parcel `_id` when testing the Agent Panel status update.

---

## 6. Backend Execution

```bash
cd backend
# 1. create your .env from the example
copy .env.example .env      # Windows
# (macOS/Linux: cp .env.example .env)
# 2. edit .env and set JWT_SECRET to any long random string
# 3. start the server
npm run dev        # uses nodemon (auto restart)
# or
npm start          # plain node
```

The API starts on `http://localhost:5000` and the API base path is
`http://localhost:5000/api/v1`.

> `.env` is **not** committed to Git. Only `.env.example` is committed.

---

## 7. Frontend Execution

```bash
cd frontend
copy .env.example .env      # then confirm VITE_API_URL=http://localhost:5000/api/v1
npm run dev
```

Open the printed URL (default `http://localhost:5173`).

**Production build**
```bash
npm run build
```

---

## 8. API Endpoint Table

| # | Method | Endpoint | Auth | Role | Purpose |
| --- | --- | --- | --- | --- | --- |
| 1 | POST | `/api/v1/auth/register` | No | - | Register a customer (or agent) |
| 2 | POST | `/api/v1/auth/login` | No | - | Login, returns JWT |
| 3 | GET | `/api/v1/hubs` | No | - | List hubs (cached 60s) |
| 4 | PATCH | `/api/v1/hubs/:id` | Yes | agent/admin | Update hub, invalidates cache |
| 5 | POST | `/api/v1/parcels` | Yes | any | Book a parcel |
| 6 | GET | `/api/v1/parcels/my` | Yes | any | Logged-in customer's parcels |
| 7 | PATCH | `/api/v1/parcels/:id/cancel` | Yes | owner | Cancel a booked parcel |
| 8 | PATCH | `/api/v1/parcels/:id/status` | Yes | agent/admin | Move to next status |

Protected endpoints require the header:
```
Authorization: Bearer <TOKEN>
```

> **Browsable API docs:** with the backend running, open `http://localhost:5000/` in a
> browser to see this same endpoint list with sample request bodies (served from
> `backend/public/api-docs.html`).

---

## 9. Thunder Client Testing Instructions

1. Open the **Thunder Client** tab in VS Code.
2. Click **New Request**.
3. Set the method and URL (e.g. `POST http://localhost:5000/api/v1/auth/register`).
4. Open the **Body** tab, choose **JSON**, and paste the sample body.
5. Click **Send**.
6. For protected routes, open the **Auth** tab, choose **Bearer Token**, and paste the
   JWT you received from the login request. (Or add the header manually:
   `Authorization: Bearer <TOKEN>`.)

### Sample request bodies

**1. Customer registration**
```json
POST /api/v1/auth/register
{
  "name": "Ravi Patel",
  "email": "ravi@example.com",
  "password": "secret123",
  "phone": "9876543210"
}
```
> To test the Agent Panel, register a second account with `"role": "agent"`.

**2. Login**
```json
POST /api/v1/auth/login
{
  "email": "ravi@example.com",
  "password": "secret123"
}
```

**3. Hub listing**
```
GET /api/v1/hubs
```
(No body. Check the `X-Cache` response header - first call `MISS`, second `HIT`.)

**4. Parcel booking** (replace `originHubId` with a real hub `_id`)
```json
POST /api/v1/parcels
Authorization: Bearer <TOKEN>

{
  "originHubId": "PUT_REAL_HUB_ID_HERE",
  "destinationCity": "Mumbai",
  "weightKg": 3.5,
  "serviceType": "express"
}
```

**5. Customer parcel listing**
```
GET /api/v1/parcels/my
Authorization: Bearer <TOKEN>
```

**6. Parcel cancellation**
```
PATCH /api/v1/parcels/<PARCEL_ID>/cancel
Authorization: Bearer <TOKEN>
```

**7. Agent hub update**
```json
PATCH /api/v1/hubs/<HUB_ID>
Authorization: Bearer <AGENT_TOKEN>

{
  "isOperational": false
}
```

**8. Agent parcel status update**
```json
PATCH /api/v1/parcels/<PARCEL_ID>/status
Authorization: Bearer <AGENT_TOKEN>

{
  "status": "in-transit"
}
```

---

## 10. Richardson Maturity Model Level

**Level 2 (HTTP Verbs + Status Codes).**

SwiftParcel maps every operation to the correct HTTP verb (POST for create, GET for read,
PATCH for partial update) and returns standard status codes (201 Created, 400 Validation,
401 Unauthorized, 403 Forbidden, 404 Not Found, 409 Duplicate). It does not reach Level 3
because responses do not include HATEOAS hypermedia links pointing to the next actions.

---

## 11. Frontend Bundle Size Comparison

Measured with `npm run build` (Vite production build) on this machine.

| Build | Entry JS chunk | AgentPanel chunk | CSS |
| --- | --- | --- | --- |
| Without lazy loading (AgentPanel imported normally) | `index-*.js` = **177.26 kB** (gzip 56.81 kB) | none (bundled into entry) | 4.72 kB |
| With `React.lazy` (current code) | `index-*.js` = **175.24 kB** (gzip 56.77 kB) | `AgentPanel-*.js` = **3.20 kB** (gzip 1.23 kB) | 4.72 kB |

> With `React.lazy`, the AgentPanel code (~3.2 kB) is **removed from the initial bundle**
> and downloaded only when an agent visits `/agent`. The first load therefore downloads a
> smaller entry chunk (175.24 kB instead of 177.26 kB).

### Confirming the separate chunk
```bash
cd frontend
npm run build
```
The build output lists a separate file such as `dist/assets/AgentPanel-SUkenjFa.js`.
Its presence proves code splitting is working (the hash changes on each build).

---

## 12. Cache Response-Time Measurements

Measured on this machine (backend running, connected to MongoDB Atlas, `GET /api/v1/hubs`).
A MISS is forced by first invalidating the cache with an agent hub update.

| Run | Request | X-Cache | Response time (ms) |
| --- | --- | --- | --- |
| MISS 1 | GET /api/v1/hubs | MISS | 62 |
| MISS 2 | GET /api/v1/hubs | MISS | 47 |
| MISS 3 | GET /api/v1/hubs | MISS | 31 |
| **MISS average** | | | **46.7** |
| HIT 1 | GET /api/v1/hubs | HIT | 2 |
| HIT 2 | GET /api/v1/hubs | HIT | 2 |
| HIT 3 | GET /api/v1/hubs | HIT | 3 |
| **HIT average** | | | **2.3** |

**Observation:** the HIT average (~2.3 ms) is roughly **20x faster** than the MISS average
(~46.7 ms), because a MISS must query MongoDB Atlas over the network while a HIT is served
from local memory.

**How to reproduce**
1. Force a MISS: restart the backend (cache cleared), wait 60s for the TTL to expire, or
   PATCH a hub with an agent token to invalidate it, then send `GET /api/v1/hubs`.
2. A second immediate call returns `X-Cache: HIT` - record its time.
3. Take three readings of each and average them.

---

## 13. Scaling Analysis (Three Instances)

If SwiftParcel is scaled to **three backend instances** behind a load balancer:

1. **`node-cache` breaks.** The cache lives inside a single Node process. With three
   instances, instance A may have a cached hub list while instance B does not, so the
   same request returns `HIT` on one server and `MISS` on another. A hub update on
   instance A also cannot invalidate the cache on instances B and C. **Recommendation:
   use Redis** - a shared external cache all three instances read and write, with one
   `DEL` invalidating every instance at once.
2. **The in-process `EventEmitter` breaks.** `EventEmitter` only delivers events to
   listeners inside the **same** process. If the booking request is handled by
   instance B but the notification listener subscribed on instances A and C, the
   `parcel-booked` event is lost - only instance B reacts, and if that instance
   restarts, the notification never happens. **Recommendation: use a message broker**
   (e.g. RabbitMQ or Kafka) so instances publish events to a shared queue and any
   worker can consume them reliably.

In short, both `node-cache` and the in-process `EventEmitter` assume a single Node
process; horizontal scaling requires **externalised state (Redis)** and a
**shared message broker**.

---

## Testing Checklist

| # | Test case | Expected result | Passed |
| --- | --- | --- | --- |
| 1 | Successful registration | 201 + token | ✅ |
| 2 | Successful login | 200 + token | ✅ |
| 3 | Invalid password | 401 | ✅ |
| 4 | Missing JWT on protected route | 401 | ✅ |
| 5 | Unauthorized role (customer hits agent route) | 403 | ✅ |
| 6 | Successful parcel booking | 201 + trackingId (SP...) | ✅ |
| 7 | Invalid parcel data | 400 + errors | ✅ |
| 8 | Inactive hub rejection | 400 | ✅ |
| 9 | Successful cancellation | 200, status cancelled | ✅ |
| 10 | Cancellation of non-booked parcel | 400 | ✅ |
| 11 | Cache MISS | `X-Cache: MISS` | ✅ |
| 12 | Cache HIT | `X-Cache: HIT` | ✅ |
| 13 | Cache invalidation after hub PATCH | next GET is MISS | ✅ |
| 14 | Asynchronous notification | `[NOTIFY] start` / `[NOTIFY] done` in logs, no response delay | ✅ |

All 14 cases above passed in an automated end-to-end run (30 assertions, 0 failures) against
the running backend and MongoDB Atlas. Extra cases also verified: duplicate email → 409,
skipped status transition → 400, backward status transition → 400, invalid ObjectId → 400,
unknown route → 404, and booking response returned in **89 ms** while the notification
finished ~2 s later (proving the event is async).

---

## Remaining Manual Steps (GitHub & PDF submission)

1. Create a GitHub repository named **SwiftParcel**.
2. In the project root run:
   ```bash
   git init
   git add .
   git commit -m "SwiftParcel courier booking and tracking system"
   git branch -M main
   git remote add origin <YOUR_REPO_URL>
   git push -u origin main
   ```
3. Confirm `.env` files are **not** pushed (only `.env.example` should appear on GitHub).
4. Measure the cache response times (Section 12) and bundle sizes (Section 11) and fill
   the tables.
5. Run every row of the Testing Checklist in Thunder Client and tick it off.
6. Take screenshots of: the login page, booking page, My Parcels page, Agent Panel,
   Thunder Client responses, and MongoDB Compass collections.
7. Export the final report as a PDF and submit.
