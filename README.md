# PageTurn — Personal Reading Progress Tracker (MERN)

A full-stack personal reading progress tracker built with **MongoDB**, **Express**, **React (Vite)**, and **Node.js**, secured with **JWT authentication** and strict per-user data isolation.

---

## Features

- **Add Books**: Enter Book Title, Author Name, Total Pages, and Pages Read with a live starting progress bar preview.
- **Visual Progress Tracking**: Displays reading progress as a percentage and matte progress bar per book, with status tags (`Not Started`, `Reading`, `Completed`).
- **Update Progress**: Edit Pages Read (and book details) in a modal with a synced range slider, or use `+10 pg` for quick updates.
- **Delete Books**: Remove books safely with a confirmation modal.
- **Validation**: Client-side and server-side (Express + Mongoose) validation ensure `Total Pages > 0` and `0 <= Pages Read <= Total Pages` (whole numbers).
- **Toast Notifications**: Clear feedback via `react-hot-toast` for adding, updating, deleting, login/logout, and validation errors.
- **Search & Filter**: Filter by reading status (`All`, `Reading`, `Completed`, `Not Started`) and search by title or author.
- **Summary Ledger**: Live totals for books, completed books, pages read, and overall completion percentage.

---

## Security Highlights

- **JWT Authentication**: Passwords are hashed with `bcryptjs` (12 salt rounds). Login and registration return signed JWTs (`jsonwebtoken`) verified via `Authorization: Bearer <token>`.
- **Per-User Data Isolation**: Every `Book` document stores an indexed `user` ObjectId reference. All CRUD endpoints scope queries strictly to `{ user: req.user._id }` so no user can view, edit, or delete another user's dashboard or books.
- **Protected API Endpoints**: All `/api/books/*` routes and `/api/auth/me` require a valid JWT.
- **Hardening**: `helmet` security headers, origin-scoped `cors`, `100kb` JSON body limit, rate limiting on auth routes, invalid ObjectId checks, and no mass-assignment of ownership fields.

---

## Project Structure

```text
.
├── server/
│   ├── config/db.js              # MongoDB connection (local & Atlas with SRV DNS fallback)
│   ├── middleware/auth.js        # JWT verification middleware
│   ├── middleware/errorHandler.js
│   ├── models/User.js            # User schema with bcrypt password hashing
│   ├── models/Book.js            # Book schema with validation & progress virtuals
│   ├── routes/authRoutes.js      # Register, login, /me
│   ├── routes/bookRoutes.js      # Protected CRUD routes scoped by user
│   ├── server.js                 # Express app entry point
│   ├── .env.example              # Environment variable template
│   └── package.json
├── client/
│   ├── index.html                # Editorial typography (Newsreader + DM Sans)
│   ├── vite.config.js            # Dev server & /api proxy config
│   ├── src/
│   │   ├── api/axios.js          # Axios instance with Bearer token interceptor
│   │   ├── context/AuthContext.jsx
│   │   ├── components/           # AuthPage, Dashboard, BookForm, BookCard, modals, Navbar
│   │   ├── App.jsx
│   │   ├── index.css             # Complete styling & responsive layout
│   │   └── main.jsx
│   └── package.json
├── .gitignore
├── package.json
└── README.md
```

---

## Local Installation Guide (Git Bash)

### Prerequisites

- **Node.js** v18 or higher (`node -v`)
- **npm** (`npm -v`)
- **Git** / **Git Bash**
- **MongoDB** — either:
  - Local MongoDB Community Server + MongoDB Compass (`mongodb://127.0.0.1:27017`), **or**
  - A MongoDB Atlas cluster (`mongodb+srv://...`)

### 1. Clone the repository

```bash
git clone <your-github-repo-url>
cd <your-repo-folder-name>
```

### 2. Configure environment variables

Copy the example environment file:

```bash
cp server/.env.example server/.env
```

Generate a strong `JWT_SECRET`:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

Open `server/.env` and configure it:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/reading_progress_tracker
JWT_SECRET=<paste-generated-secret-here>
JWT_EXPIRES_IN=7d
CLIENT_ORIGIN=http://localhost:5173
```

> **Using MongoDB Atlas instead of local MongoDB?** Set `MONGO_URI` to:
> ```env
> MONGO_URI=mongodb+srv://<username>:<db_password>@<cluster>.mongodb.net/reading_progress_tracker?retryWrites=true&w=majority
> ```
> Make sure your IP address (or `0.0.0.0/0` for development) is allowed in **Atlas → Network Access**. Never commit `server/.env` to GitHub.

### 3. Install dependencies

From the project root:

```bash
npm run install:all
```

Or install server and client separately:

```bash
npm --prefix server install && npm --prefix client install
```

### 4. Make sure MongoDB is running

If using local MongoDB, verify the service is running and open **MongoDB Compass** at:

```text
mongodb://127.0.0.1:27017
```

The `reading_progress_tracker` database will be created automatically once you register your first account or add a book.

### 5. Run the application

Open **two Git Bash terminals**:

**Terminal 1 — Start the Backend API (Port 5000):**

```bash
cd server && npm run dev
```

Expected output:

```text
MongoDB connected: 127.0.0.1/reading_progress_tracker
Server running on http://localhost:5000
```

**Terminal 2 — Start the React Frontend (Port 5173):**

```bash
cd client && npm run dev
```

Open **http://localhost:5173** in your browser.

---

## Available Scripts

| Command (from root) | Description |
|---------------------|-------------|
| `npm run install:all` | Install dependencies for both `server` and `client` |
| `npm run dev:server` | Start backend with `nodemon` (port 5000) |
| `npm run start:server` | Start backend in production mode (`node server.js`) |
| `npm run dev:client` | Start Vite React dev server (port 5173) |
| `npm run build:client` | Create production build inside `client/dist/` |

---

## API Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `GET` | `/api/health` | Public | Server health check |
| `POST` | `/api/auth/register` | Public | Register a new user and return JWT |
| `POST` | `/api/auth/login` | Public | Sign in and return JWT |
| `GET` | `/api/auth/me` | Bearer JWT | Get currently logged-in user |
| `GET` | `/api/books` | Bearer JWT | Get all books owned by logged-in user |
| `GET` | `/api/books/:id` | Bearer JWT | Get a single book owned by logged-in user |
| `POST` | `/api/books` | Bearer JWT | Add a new book |
| `PUT` | `/api/books/:id` | Bearer JWT | Update book details / pages read |
| `DELETE` | `/api/books/:id` | Bearer JWT | Delete a book |

---

## Troubleshooting

- **`querySrv ETIMEOUT` with MongoDB Atlas**: Your Wi-Fi/router may block DNS SRV lookups. The server automatically retries with `8.8.8.8` and `1.1.1.1` (configurable via `DNS_SERVERS` in `server/.env`). If your network blocks external DNS entirely, use local MongoDB, a mobile hotspot, or Atlas's standard non-SRV `mongodb://` connection string.
- **Port 5000 or 5173 already in use**: Stop the existing process or update `PORT` in `server/.env` (and update the proxy target in `client/vite.config.js` if you change the backend port).
- **CORS error**: Confirm `CLIENT_ORIGIN` in `server/.env` matches the exact frontend URL (e.g. `http://localhost:5173`).

---

## License

This project is open source and available for personal and educational use.
