# CodeMetrics Backend

<p align="center">

![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express-000000?style=for-the-badge&logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-47A248?style=for-the-badge&logo=mongodb&logoColor=white)
![Mongoose](https://img.shields.io/badge/Mongoose-880000?style=for-the-badge&logo=mongoose&logoColor=white)
![Redis](https://img.shields.io/badge/Redis-DC382D?style=for-the-badge&logo=redis&logoColor=white)
![JWT](https://img.shields.io/badge/JWT-000000?style=for-the-badge&logo=jsonwebtokens&logoColor=white)

</p>

CodeMetrics Backend is a REST API built with Node.js, Express, MongoDB, and Redis. It powers the CodeMetrics platform by handling user authentication, managing tracked Codeforces handles, and serving cached analytics, friend leaderboards, CP31 progress, and upcoming contests.

---

## Live Links

- **Backend API:** https://codemetrics-backend.onrender.com/
- **Frontend App:** https://codemetrics-frontend.vercel.app/
- **Frontend Repository:** https://github.com/BadalKumar0159/CodeMetrics-Frontend

---

## Key Highlights

- **Redis Caching Layer:** Caches Codeforces profiles, submission histories, leaderboards, and contest lists to speed up repeat requests and reduce external API calls, with automatic fallback if Redis is unavailable.
- **Rate-Limit-Safe API Fetching:** Batches user info requests and add delays between uncached Codeforces API calls to stay safely within Codeforces rate limits.
- **Backend Data Processing:** Transforms raw Codeforces submission logs into structured, ready-to-use metrics for profile charts, leaderboards, and CP31 tracking—keeping the frontend fast and lightweight.
- **Clean Layered Architecture:** Separates routes, auth middleware, controllers, database models, and external API services for maintainability.
- **Secure Authentication:** Uses password hashing, JWT-based route protection, and live Codeforces handle validation before saving user lists.

---

## Features

### Authentication
- User registration and login with email validation and `bcryptjs` password hashing.
- Protected routes using JWT token verification.

### Competitor Handle Management
- Validates Codeforces handles against the live Codeforces API before saving them.
- Supports adding, removing, and fetching a user's tracked competitor handles in MongoDB.

### Codeforces Analytics & Services
- **Profile Analytics:** Computes solved problem counts, active days, rating breakdowns, verdict distributions, top languages, top tags, and 30-day activity trends.
- **Friend Leaderboards:** Calculates time-filtered rankings (submissions, solved problems, active days, and ratings) across saved handles.
- **Integrated CP31 Sheet:** Syncs solved problem IDs from user submissions to track progress on CP31 practice ladders.
- **Upcoming Contests:** Fetches scheduled Codeforces contests and sorts them by start time.

---

## API Endpoints

### Auth (`/api/auth`)

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| `POST` | `/api/auth/register` | Public | Register a new user account |
| `POST` | `/api/auth/login` | Public | Log in and receive a JWT token |

### User Management (`/api/user`)

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| `POST` | `/api/user/add` | Protected | Validate and add a Codeforces handle |
| `POST` | `/api/user/remove` | Protected | Remove a saved Codeforces handle |
| `GET` | `/api/user/fetchusernames` | Protected | Get all saved handles for the user |

### Codeforces Data (`/api/codeforces`)

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| `GET` | `/api/codeforces/leaderboard` | Protected | Get leaderboard stats (supports `timeRange` query) |
| `GET` | `/api/codeforces/profile/:username` | Public | Get profile details and chart analytics |
| `GET` | `/api/codeforces/cp31/:username` | Public | Get solved problem IDs for CP31 tracking |
| `GET` | `/api/codeforces/contests` | Public | Get upcoming Codeforces contests |

---

## Tech Stack

| Technology | Role |
|------------|------|
| Node.js | Runtime environment |
| Express | REST API framework |
| MongoDB & Mongoose | Database and data modeling |
| Redis (`ioredis`) | In-memory caching |
| JWT & `bcryptjs` | Authentication and password security |

---

## Project Structure

```text
CodeMetrics-Backend
├── config/
│   ├── connectDB.js
│   └── redis.js
├── controllers/
│   ├── authController.js
│   ├── codeforcesController.js
│   └── userController.js
├── middlewares/
│   └── authMiddleware.js
├── models/
│   ├── list.js
│   └── user.js
├── routes/
│   ├── authRoutes.js
│   ├── codeforcesRoutes.js
│   └── userRoutes.js
├── services/
│   └── codeforces/
│       ├── contestService.js
│       ├── cp31Service.js
│       ├── leaderboardService.js
│       └── profileService.js
├── .gitignore
├── package.json
├── README.md
└── server.js
```

---

## Local Setup

1. Clone the repository and install dependencies:

```bash
git clone [https://github.com/BadalKumar0159/CodeMetrics-Backend.git](https://github.com/BadalKumar0159/CodeMetrics-Backend.git)
cd CodeMetrics-Backend
npm install
```

2. Create a `.env` file in the root directory:

```env
PORT=8000
DATABASE_URL=your_mongodb_connection_string
REDIS_URL=your_redis_connection_url
JWT_SECRET=your_jwt_secret_key
```

3. Start the server:

```bash
# Development (with nodemon)
npm run server

# Production
npm start
```

---

## Environment Variables

| Variable | Description |
|----------|-------------|
| `PORT` | Server port (defaults to `8000`) |
| `DATABASE_URL` | MongoDB connection string |
| `REDIS_URL` | Redis connection URL |
| `JWT_SECRET` | Secret key for signing JWT tokens |

---

If you found this project useful, feel free to star the repository.
