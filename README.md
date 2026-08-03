# ⚙️ CodeMetrics Backend

<p align="center">

![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express-000000?style=for-the-badge&logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-47A248?style=for-the-badge&logo=mongodb&logoColor=white)
![Mongoose](https://img.shields.io/badge/Mongoose-880000?style=for-the-badge&logo=mongoose&logoColor=white)

</p>

A scalable **Node.js** and **Express.js** REST API that powers the **CodeMetrics** platform. It handles user authentication, Codeforces username management, database operations, and provides APIs for analytics consumed by the frontend application.

---

## 🌐 Live API

- **API Base URL:** https://codemetrics-backend.onrender.com/
- **Frontend Application:** https://codemetrics-frontend.vercel.app/

---

## Table of Contents

- Features
- Tech Stack
- Project Structure
- Installation
- API Modules
- Environment Variables
- Related Repository
- Future Improvements
- Key Highlights

---

## ✨ Features

### Authentication

- User Registration
- Secure User Login
- User Verification

### Username Management

- Add Codeforces usernames
- Remove usernames
- Retrieve saved usernames

### Database

- MongoDB Integration
- Mongoose ODM
- Efficient User Data Storage

### REST APIs

- Authentication APIs
- Username Management APIs
- Frontend Integration APIs

---

## 🛠️ Tech Stack

| Technology | Purpose |
|------------|---------|
| Node.js | Runtime Environment |
| Express.js | Backend Framework |
| MongoDB | Database |
| Mongoose | ODM |
| CORS | Cross-Origin Resource Sharing |
| dotenv | Environment Variable Management |

---

## 📁 Project Structure

```text
CodeMetrics-Backend
│
├── controller
├── db
├── models
├── routes
├── server.js
├── package.json
└── README.md
```

---

## ⚙️ Installation

### Clone Repository

```bash
git clone https://github.com/BadalKumar0159/CodeMetrics-Backend.git
```

### Install Dependencies

```bash
npm install
```

### Create a `.env` file

```env
DATABASE_URL=your_mongodb_connection_string
PORT=8000
```

### Run Development Server

```bash
npm run server
```

---

## 📡 API Modules

### Authentication

- Register User
- Login User
- Get User ID

### Username Management

- Add Username
- Remove Username
- Fetch Usernames

---

## 🔐 Environment Variables

### Backend (`.env`)

| Variable | Description |
|----------|-------------|
| `DATABASE_URL` | MongoDB connection string |
| `PORT` | Backend server port |

---

## 📦 Related Repository

The frontend application for this project is available here:

**CodeMetrics Frontend**

https://github.com/BadalKumar0159/CodeMetrics-Frontend

---

## 🚀 Future Improvements

- JWT Authentication
- Input Validation
- Rate Limiting
- API Documentation

---

## ⭐ Key Highlights

- RESTful API Architecture
- Secure Authentication
- Codeforces Username Management
- MongoDB Database Integration
- Modular Backend Structure
- Frontend API Integration

---

⭐ If you found this project useful, consider giving it a star on GitHub!
