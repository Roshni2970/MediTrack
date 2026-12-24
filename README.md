# Medicine Reminder Application (MERN Stack)

A beginner-level MERN stack web application where a user can register, log in and manage a personal list of medicine reminders. The dashboard shows today's medicines sorted by time with three reminder labels: **Due Now**, **Upcoming** and **Missed**.

> **Disclaimer:** This is a college student project. It is **not a real medical product** and must not be used to manage real medication. All medicine data in this project is **sample data only**. No real patient information is used.

## Features

**Authentication**
- Register with name, email and password
- Login with email and password
- Passwords are hashed with bcrypt
- JWT token is created on login/register and verified on every protected request
- Logout
- Dashboard and medicine pages are protected (React `ProtectedRoute` on the frontend, `protect` middleware on the backend)
- Every user can see and change only their own medicines

**Medicine management**
- Add, view, edit and delete medicines (from Today's Reminders cards or the All My Medicines table)
- Mark a medicine as Taken (from Today's Reminders cards or the All My Medicines table)

**Dashboard**
- Shows today's medicines only, sorted by time
- Labels: Due Now, Upcoming, Missed (and Taken)
- Labels refresh every minute using `useEffect` and `setInterval`, and immediately when returning to the tab
- Greeting card with today's progress ring and the next medicine
- Week strip (Monday to Sunday) to look at the medicines of another day of the current week
- Counts for Due Now, Upcoming, Missed and Taken
- "All My Medicines" table with Mark as Taken, Edit and Delete (delete asks for confirmation)

**Design**
- Responsive layout: top bar on computers, bottom navigation bar on phones
- Split-screen Login and Register pages with a show/hide password button
- Colour-coded medicine cards and status badges; today's list is grouped into Morning, Afternoon, Evening and Night
- Light and dark mode (toggle button in the top bar, choice is saved in the browser)
- Small pop-up messages (toast) after add, edit, delete and mark as taken
- Loading placeholders (skeleton) and a password strength bar on the Register page
- Icons are small inline SVG components, so no icon library is needed
- Font: Plus Jakarta Sans (loaded from Google Fonts in `client/index.html`; a normal system font is used if the internet is off)

**Medicine fields:** name (required), dosage (required), date (required), time (required), notes (optional), status (Pending by default, or Taken), user (reference to the logged-in user).

## Technologies Used

| Part      | Technologies |
|-----------|--------------|
| Frontend  | React.js (Vite), React Router, Context API, Fetch API, HTML, CSS (plain CSS, no UI library), JavaScript |
| Backend   | Node.js, Express.js, Mongoose, bcrypt, JSON Web Token (JWT), dotenv, cors |
| Database  | MongoDB (MongoDB Atlas) |
| Tools     | Postman, Git, GitHub, Nodemon |

No email, SMS or push notifications are used. Reminders are only shown on the dashboard.

## Folder Structure

```
medicine-reminder/
├── README.md
├── server/
│   ├── config/db.js                   # MongoDB connection
│   ├── models/User.js                 # User schema
│   ├── models/Medicine.js             # Medicine schema
│   ├── controllers/authController.js  # register, login, me
│   ├── controllers/medicineController.js  # medicine CRUD + mark taken
│   ├── routes/authRoutes.js
│   ├── routes/medicineRoutes.js
│   ├── middleware/authMiddleware.js   # JWT check (protect)
│   ├── middleware/errorMiddleware.js  # 404 + error handler
│   ├── postman/MedicineReminder.postman_collection.json
│   ├── seed.js                        # demo user + sample medicines
│   ├── server.js
│   ├── .env / .env.example
│   └── package.json
└── client/
    ├── public/_redirects              # needed for React Router on Netlify/Render static
    ├── src/
    │   ├── components/   Navbar, ProtectedRoute, AuthLayout, InputField, MedicineForm,
    │   │                 MedicineCard, ConfirmModal, Toast, ThemeToggle, Icons
    │   ├── pages/        Register, Login, Dashboard, AddMedicine, EditMedicine
    │   ├── context/      AuthContext.jsx
    │   ├── utils/        api.js (Fetch helper), reminder.js (label logic)
    │   ├── App.jsx
    │   ├── main.jsx
    │   └── index.css
    ├── index.html
    ├── vite.config.js
    ├── .env.example
    └── package.json
```

## Installation and Running

**Requirements:** Node.js 18 or above, a free MongoDB Atlas cluster (or local MongoDB).

### 1. Backend

```bash
cd server
npm install
```

Open `server/.env` and fill in your values (see "Environment Variables" below), then:

```bash
npm run dev
```

Expected output:

```
Server running on port 5000
MongoDB connected: <your-cluster-host>
```

Optional: create a demo user and sample medicines:

```bash
npm run seed
```

### 2. Frontend

Open a second terminal:

```bash
cd client
npm install
npm run dev
```

Open http://localhost:5173 in the browser. In development, Vite forwards `/api` requests to the backend on port 5000, so no extra setup is needed.

## Environment Variables

**server/.env** (never push this file to GitHub)

| Name         | Meaning |
|--------------|---------|
| PORT         | Port of the backend, e.g. 5000 |
| MONGO_URI    | MongoDB Atlas connection string |
| JWT_SECRET   | Long random text used to sign tokens |
| CLIENT_URL   | Address of the React app allowed by CORS, e.g. http://localhost:5173 (separate several with commas) |

**client/.env** (only needed after deployment)

| Name          | Meaning |
|---------------|---------|
| VITE_API_URL  | Full backend API address, e.g. https://your-backend.onrender.com/api |

`.env.example` files with placeholder values are included in both folders. The real `.env` files are listed in `.gitignore`.

## Sample Test Credentials

After running `npm run seed` in the server folder:

| Email | Password |
|-------|----------|
| demo@example.com | demo1234 |

These are sample credentials for the demo account created by the seed script. You can also create your own account on the Register page.

## API Endpoints

Base URL (development): `http://localhost:5000`

**Auth**

| Method | URL | Protected | Description | Success |
|--------|-----|-----------|-------------|---------|
| POST | /api/auth/register | No | Register (name, email, password) | 201 |
| POST | /api/auth/login | No | Login (email, password) | 200 |
| GET  | /api/auth/me | Yes | Get logged-in user | 200 |

**Medicines** (all need header `Authorization: Bearer <token>`)

| Method | URL | Description | Success |
|--------|-----|-------------|---------|
| POST   | /api/medicines | Add medicine | 201 |
| GET    | /api/medicines | Get all my medicines | 200 |
| GET    | /api/medicines/:id | Get one medicine | 200 |
| PUT    | /api/medicines/:id | Edit medicine | 200 |
| PATCH  | /api/medicines/:id/taken | Mark as Taken | 200 |
| DELETE | /api/medicines/:id | Delete medicine | 200 |

**Error responses** use this format: `{ "success": false, "message": "..." }`

| Situation | Status |
|-----------|--------|
| Missing or invalid input (name, dosage, date, time, email, password) | 400 |
| Invalid medicine ID | 400 |
| Missing, wrong or expired token | 401 |
| Wrong email or password | 401 |
| Medicine not found (or belongs to another user) | 404 |

Request body examples:

```json
// POST /api/auth/register
{ "name": "Test Student", "email": "student@example.com", "password": "test1234" }

// POST /api/medicines
{ "name": "Sample Vitamin C", "dosage": "1 tablet", "date": "2026-12-20", "time": "08:00", "notes": "After breakfast" }
```

## How the Reminder Labels Work

The logic is in `client/src/utils/reminder.js`. For a Pending medicine:

| Condition | Label |
|-----------|-------|
| Today's time has not come yet | Upcoming |
| Current time is within 15 minutes after the medicine time | Due Now |
| More than 15 minutes late | Missed |
| Status is Taken | Taken |

The Dashboard keeps the current time in state and updates it every 60 seconds with `setInterval` inside `useEffect`, so labels change without refreshing the page.

## Testing with Postman

1. Start the backend.
2. In Postman choose **Import** and select `server/postman/MedicineReminder.postman_collection.json`.
3. Run the requests in order from the top: Register, then Login, then the medicine requests. The collection saves `token` and `medicineId` automatically and checks the expected status codes.
4. Take screenshots of your results for your report.

## Security Notes

- Passwords are never stored as plain text (bcrypt hash).
- The JWT secret and database credentials are stored only in `.env` files, which are excluded by `.gitignore`.
- Expired or invalid tokens (`401`) automatically sign the user out and redirect to the Login page.
- Every medicine query filters by the logged-in user's id, so one user cannot read or change another user's medicines.
- Only the allowed medicine fields are accepted from the request body, and request inputs are type-checked and trimmed.
- Medicine dates are validated as real calendar dates (e.g., `2026-02-31` is rejected) on both frontend and backend.

## Deployment (Render + Netlify, or Render for both)

1. Push the project to GitHub (check that no `.env` file is pushed).
2. MongoDB Atlas: create a database user and under Network Access allow Render to connect (0.0.0.0/0 for a student project).
3. **Backend on Render** (Web Service): root directory `server`, build command `npm install`, start command `npm start`. Add environment variables `MONGO_URI`, `JWT_SECRET` and `CLIENT_URL` (your frontend address) in the Render dashboard.
4. **Frontend** (Render Static Site or Netlify): root directory `client`, build command `npm run build`, publish directory `dist`. Add environment variable `VITE_API_URL` = `https://<your-backend>.onrender.com/api`.
5. Open the frontend address and test register, login and add medicine.

## Screenshots

Add your own screenshots here after running the project:

- Register page
- Login page
- Dashboard (Due Now, Upcoming, Missed labels)
- Add Medicine page
- Edit Medicine page
- Postman test results

## AI Assistance Disclosure

This project was developed with the help of an AI assistant (Claude by Anthropic). The AI produced the starting code and structure. I was responsible for running it, reading it, testing it and understanding it.

**What was checked before delivery:** the JavaScript and JSX files were syntax-checked, the reminder label function was tested with sample times, and the React screens were rendered in a browser with a fake (mock) API to check the layout on computer and phone sizes. The real backend with MongoDB could **not** be run during code generation, so the full application must be tested by running it with a real MongoDB database.

### Sample AI prompts used during development

> **Note for the student:** Replace or edit the entries below so they match what you really asked and what you really changed. The review notes show the kind of checking expected; write down your own findings.

**Prompt 1 - Project setup**
"I am a beginner MERN stack student. Build a Medicine Reminder Application using MongoDB, Express, React, Node, bcrypt, JWT, React Router and Fetch API, with simple beginner-friendly code and a client/server folder structure."
*How the output was reviewed and corrected:* I compared the generated folders with the required structure, read each file, and ran `npm install` and both servers. (Add any errors you faced and how you fixed them.)

**Prompt 2 - Authentication**
"Write registration and login APIs using bcrypt and JWT, and a middleware that protects routes and stores the logged-in user in req.user."
*How the output was reviewed and corrected:* I checked that passwords are saved as hashes in MongoDB, that a wrong password returns 401, and that a request without a token is rejected. I tested these in Postman. (Add your own findings.)

**Prompt 3 - Reminder logic**
"Create a function that labels a medicine as Due Now, Upcoming or Missed based on its date and time, and refresh the labels every minute in React using useEffect."
*How the output was reviewed and corrected:* I tried times before, at and after the medicine time, checked the 15-minute Due Now window, and confirmed that the interval timer is cleared when the Dashboard closes. (Add your own findings.)

## Author

Your Name - College Individual Project
