# MediTrack — Medicine Reminder Application (MERN Stack)

A full-stack MERN Medicine Reminder web application where users can register, log in, and manage their own personal list of medicines. The dashboard displays today's medicines in chronological order with live reminder labels: **Due Now**, **Upcoming**, **Missed**, and **Taken**.

> **Disclaimer:** This is a student learning project. It is **not a real medical product** and must not be used for real medical treatment or medication decisions. All medicine entries in this repository are **sample data only**.

## Live Demo

- **Frontend:** `<add-your-deployed-frontend-url>`
- **Backend API:** `<add-your-deployed-backend-url>`

## Features

**Authentication & Security**
- Register, log in, and log out with form validation (including email format, name length, and password strength bar)
- Passwords hashed with `bcrypt`
- JWT authentication stored securely and verified by backend `protect` middleware
- Automatic logout and redirect to `/login` when an authenticated request returns `401` (expired/invalid token)
- Protected React routes (`ProtectedRoute`) — dashboard and medicine forms require login
- Strict per-user isolation: every database query filters by `user: req.user._id`, so users only see and edit their own medicines

**Medicine Management (CRUD)**
- Add, view, edit, and delete medicines
- Mark medicines as **Taken** from the spotlight card, Today's medicines rows, or the All My Medicines table
- Delete confirmation modal (`Escape` key and overlay click supported)
- Changing a medicine's date or time automatically resets its status to **Pending**
- Validation for required fields, field lengths, `HH:MM` 24-hour time, and real calendar dates (e.g., `2026-02-31` is rejected) on both frontend and backend

**Dashboard & Reminder Logic**
- Greeting header with live date/time clock and **+ Add medicine** button
- Highlighted **Due now / Up next** spotlight card with one-click **Mark as taken** (shows today's completion ring when caught up)
- Four status count cards: **Taken**, **Due now**, **Missed**, and **Upcoming**
- Monday–Sunday week strip to view medicines scheduled on other days of the current week
- Today's medicines list sorted in chronological order
- Reminder labels refresh every 60 seconds using `useEffect` + `setInterval`, and immediately when returning to the browser tab (`visibilitychange`)
- **All my medicines** table with quick **Mark as taken**, **Edit**, and **Delete** actions

**UI & Design**
- Navy & mint **frosted glass** design with a **light, airy background by default** and an optional **dark deep-navy glass** mode toggle (saved in `localStorage`)
- Frosted glass **sidebar** on desktop (`Today`, `All medicines`, `Add medicine`, profile, theme toggle, `Log out`) and top/bottom navigation on mobile
- Login screen with an animated **"One dose at a time"** clay character SVG and a **Pause animation** checkbox (respects `prefers-reduced-motion`)
- Centered frosted glass cards for Register, Add Medicine, and Edit Medicine
- Toast notifications (with stable auto-dismiss timing) and loading skeletons
- Plain CSS and inline SVG icons — no UI framework or extra icon library
- Typography: **Poppins** (headings) and **Inter** (body) loaded from Google Fonts with system fallbacks

**Medicine fields:** `name` (String, required), `dosage` (String, required), `date` (YYYY-MM-DD real calendar date, required), `time` (24-hour HH:MM, required), `notes` (String, optional), `status` (`Pending` | `Taken`, default: `Pending`), `user` (ObjectId reference to `User`).

## Technologies Used

| Layer | Technologies |
|-------|--------------|
| Frontend | React 18 (Vite), React Router 6, Context API, Fetch API (`async/await`), HTML, plain CSS |
| Backend | Node.js, Express.js, Mongoose, bcrypt, JSON Web Token (JWT), dotenv, cors |
| Database | MongoDB Atlas |
| Tools | VS Code, Postman, Git, GitHub, Nodemon |

No email, SMS, or push notification services are used. All reminders are displayed inside the application only.

## Folder Structure

```text
MediTrack/
├── README.md
├── .gitignore
├── server/
│   ├── config/db.js                   # MongoDB connection
│   ├── models/User.js                 # User Mongoose schema
│   ├── models/Medicine.js             # Medicine Mongoose schema + date validation + index
│   ├── controllers/authController.js  # Register, login, getMe
│   ├── controllers/medicineController.js  # Medicine CRUD + markAsTaken
│   ├── routes/authRoutes.js
│   ├── routes/medicineRoutes.js
│   ├── middleware/authMiddleware.js   # JWT verification (protect)
│   ├── middleware/errorMiddleware.js  # 404 & centralized error handler
│   ├── postman/MedicineReminder.postman_collection.json
│   ├── seed.js                        # Demo account + sample medicines
│   ├── server.js                      # Express app entry point
│   ├── .env.example
│   └── package.json
└── client/
    ├── public/_redirects              # SPA routing rewrite for Netlify / Render
    ├── src/
    │   ├── components/                # AuthLayout, ConfirmModal, Icons, InputField,
    │   │                              # MedicineCard, MedicineForm, Navbar,
    │   │                              # ProtectedRoute, ThemeToggle, Toast
    │   ├── context/AuthContext.jsx    # Auth state, token check, login/logout
    │   ├── pages/                     # Login, Register, Dashboard, AddMedicine, EditMedicine
    │   ├── utils/                     # api.js (Fetch helper), reminder.js (label & date logic)
    │   ├── App.jsx
    │   ├── main.jsx
    │   └── index.css
    ├── index.html
    ├── vite.config.js
    ├── .env.example
    └── package.json
```

## Local Setup

**Prerequisites:** Node.js 18+ and a MongoDB Atlas cluster (or local MongoDB).

### 1. Backend (`server/`)

```bash
cd server
npm install
```

Create a `server/.env` file based on `server/.env.example`, then optionally seed sample data and start the server:

```bash
npm run seed
npm run dev
```

Expected output:

```text
Server running on port 5000
MongoDB connected: <your-cluster-host>
```

> **Note:** If port `5000` is already in use on your machine (for example, by Docker), set a free port such as `PORT=5050` in `server/.env` and update the proxy target in `client/vite.config.js` to match.

### 2. Frontend (`client/`)

Open a second terminal:

```bash
cd client
npm install
npm run dev
```

Open **http://localhost:5173** in your browser. In development, Vite proxies `/api` requests to the backend.

To verify a production build:

```bash
npm run build
```

## Environment Variables

Do **not** commit real `.env` files to GitHub. Reference `.env.example` in each folder.

**`server/.env`**

| Name | Description |
|------|-------------|
| `PORT` | Backend server port (defaults to `5000`; Render sets this automatically) |
| `MONGO_URI` | MongoDB Atlas connection string (use a dedicated database name such as `medicine-reminder`) |
| `JWT_SECRET` | Long random secret string used to sign and verify JWT tokens |
| `CLIENT_URL` | Allowed frontend origin(s) for CORS (comma-separated, trailing slashes trimmed automatically) |

**`client/.env`** *(only needed for deployment)*

| Name | Description |
|------|-------------|
| `VITE_API_URL` | Full deployed backend API URL ending in `/api` (e.g., `https://your-backend.onrender.com/api`) |

## Sample Test Login

Created by running `npm run seed` inside `server/`:

| Email | Password |
|-------|----------|
| `demo@example.com` | `demo1234` |

You can also create your own account from the Register page.

## API Endpoints

Development base URL: `http://localhost:<PORT>` (default `5000`).

### Auth

| Method | Endpoint | Protected | Description | Success |
|--------|----------|-----------|-------------|---------|
| `POST` | `/api/auth/register` | No | Register a new user (`name`, `email`, `password`) | `201` |
| `POST` | `/api/auth/login` | No | Log in (`email`, `password`) and receive a JWT | `200` |
| `GET` | `/api/auth/me` | Yes | Get the currently logged-in user | `200` |

### Medicines *(require `Authorization: Bearer <token>`)*

| Method | Endpoint | Description | Success |
|--------|----------|-------------|---------|
| `POST` | `/api/medicines` | Add a new medicine | `201` |
| `GET` | `/api/medicines` | List all medicines of the logged-in user (sorted by date, time) | `200` |
| `GET` | `/api/medicines/:id` | Get one medicine by ID | `200` |
| `PUT` | `/api/medicines/:id` | Update medicine details | `200` |
| `PATCH` | `/api/medicines/:id/taken` | Mark a medicine as `Taken` | `200` |
| `DELETE` | `/api/medicines/:id` | Delete a medicine | `200` |

**Error format:** `{ "success": false, "message": "..." }` (`400` validation/bad ID, `401` missing/invalid token or wrong credentials, `404` not found or owned by another user).

Example request bodies:

```json
// POST /api/auth/register
{ "name": "Test Student", "email": "student@example.com", "password": "test1234" }

// POST /api/medicines
{ "name": "Sample Vitamin C", "dosage": "1 tablet", "date": "2026-12-20", "time": "08:00", "notes": "After breakfast" }
```

## How Reminder Labels Work

Implemented in `client/src/utils/reminder.js` for `Pending` medicines:

| Condition | Label |
|-----------|-------|
| Medicine status is `Taken` | **Taken** |
| Date is before today, or today and > 15 minutes past scheduled time | **Missed** |
| Today and between scheduled time and 15 minutes after | **Due Now** |
| Date is after today, or today before scheduled time | **Upcoming** |

The Dashboard keeps the current time in state and refreshes it every 60 seconds with `setInterval` inside `useEffect`, plus on tab focus (`visibilitychange`).

## Testing with Postman

1. Start the backend server.
2. In Postman, click **Import** and select `server/postman/MedicineReminder.postman_collection.json`.
3. Confirm the collection variable `baseUrl` matches your backend port (e.g., `http://localhost:5000` or `http://localhost:5050`).
4. Run requests in order from top to bottom — `token` and `medicineId` are saved automatically.

## Security Notes

- Passwords are stored only as `bcrypt` hashes.
- Secrets (`MONGO_URI`, `JWT_SECRET`) live only in `.env`, excluded by `.gitignore`.
- Every medicine query filters by `req.user._id`, preventing cross-user access.
- Request inputs are type-checked, trimmed, and allow-listed (clients cannot spoof `user`).
- Real calendar dates are validated on both client and server.
- Expired or invalid JWTs (`401`) trigger automatic logout and redirect to `/login`.

## Deployment (Render)

1. Push the repository to GitHub (verify `.env` and `node_modules/` are excluded).
2. In MongoDB Atlas → **Network Access**, allow `0.0.0.0/0`.
3. **Backend (Render Web Service):**
   - Root Directory: `server`
   - Build Command: `npm install`
   - Start Command: `npm start`
   - Env Vars: `MONGO_URI`, `JWT_SECRET`, `CLIENT_URL`
4. **Frontend (Render Static Site or Netlify):**
   - Root Directory: `client`
   - Build Command: `npm install && npm run build`
   - Publish Directory: `dist`
   - Env Var: `VITE_API_URL=https://<your-backend>.onrender.com/api`
   - Rewrite rule: `/*` → `/index.html` (`client/public/_redirects` is included for Netlify)
5. Update `CLIENT_URL` on the backend service to your deployed frontend URL.

## Screenshots

Add 4–6 screenshots after running/deploying:
- Login page
- Register page
- Dashboard (showing **Due now**, **Upcoming**, **Missed**, and **Taken** labels)
- Add Medicine page
- Edit Medicine page
- Postman test results

## AI Tools & Best Practices

AI assistants were used during development for project scaffolding, code review/validation hardening, UI redesign (navy & mint glass light/dark theme), and documentation. All generated code was reviewed, built, and verified locally.

### Sample AI Prompts Used

1. **Project Setup & Architecture**
   *"Build a Medicine Reminder Application using MongoDB, Express, React, Node, bcrypt, JWT, React Router, and Fetch API with separate `client` and `server` folders and beginner-friendly code."*
   *What was checked/corrected:* Verified the folder layout, schemas, and scripts, excluded `.env` and `node_modules/` via `.gitignore`, and confirmed local connection to MongoDB Atlas.

2. **Authentication & Backend Review**
   *"Act as a senior MERN stack developer, analyze the Project Requirement Document, and audit/harden the authentication and medicine CRUD APIs."*
   *What was checked/corrected:* Added input type checks and trimming in `authController` and `medicineController`, real calendar-date validation in `Medicine.js`, CORS origin cleanup, and automatic `401` session-expiry logout on the frontend.

3. **Reminder Logic & Frontend Validation**
   *"Create a reminder helper that labels medicines as Due Now (15-minute window), Upcoming, Missed, or Taken, and refresh the Dashboard labels every minute using `useEffect`."*
   *What was checked/corrected:* Tested boundary times (`-1`, `0`, `+15`, `+16` minutes) and leap/invalid dates with Node assertions, fixed the Toast auto-dismiss timer reset bug, and added client-side email/date/time validation.

4. **UI Redesign**
   *"Apply the MediTrack navy and mint frosted glass HTML reference design across the React app using a lighter background by default."*
   *What was checked/corrected:* Converted the HTML reference to responsive React components with light default + dark mode toggle, fixed SVG attribute casing for React, changed the seeded demo greeting to `User`, and verified the production build with `npm run build`.

## Author

**Your Name** — Individual MERN Stack Project
