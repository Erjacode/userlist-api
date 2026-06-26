# UserList REST API

Express + MongoDB Atlas CRUD API for the `UserList` database.

---

## Project Structure

```
userlist-api/
├── models/
│   └── User.js        # Mongoose schema for the 'users' collection
├── routes/
│   └── users.js       # All user route handlers
├── .env.example       # Environment variable template
├── .gitignore
├── package.json
├── server.js          # Entry point — connects to MongoDB and starts Express
└── README.md
```

---

## Setup

### 1. Clone and install
```bash
git clone <your-repo-url>
cd userlist-api
npm install
```

### 2. Configure environment
Copy `.env.example` to `.env` and fill in your MongoDB Atlas connection string:
```bash
cp .env.example .env
```

Edit `.env`:
```
MONGODB_URI=mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/UserList?retryWrites=true&w=majority
PORT=3000
```

> **MongoDB Atlas setup:**
> 1. Create a free cluster at https://cloud.mongodb.com
> 2. Create a database user (Database Access tab)
> 3. Whitelist your IP (Network Access tab — use `0.0.0.0/0` for deployment)
> 4. Click Connect → Drivers → copy the connection string
> 5. The database will be named `UserList` automatically from the URI

### 3. Run locally
```bash
npm start
# Server running on port 3000
# Connected to MongoDB Atlas — UserList database
```

---

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/users` | Get all users |
| GET | `/api/users/user/:id` | Get user by id |
| POST | `/api/users/newuser` | Create a new user |
| PUT | `/api/users/modify/:id` | Update username/email by id |
| DELETE | `/user/delete/:id` | Delete user by id |
| GET | `/api/getrandomuser` | Get one random user (bonus) |

---

## Postman Testing Guide

### GET all users
```
GET http://localhost:3000/api/users
```

### GET user by id
```
GET http://localhost:3000/api/users/user/1
```

### POST create user
```
POST http://localhost:3000/api/users/newuser
Content-Type: application/json

{
  "id": 1,
  "email": "alice@example.com",
  "username": "alice"
}
```

### PUT update user
```
PUT http://localhost:3000/api/users/modify/1
Content-Type: application/json

{
  "username": "alice_updated"
}
```

### DELETE user
```
DELETE http://localhost:3000/user/delete/1
```

### GET random user
```
GET http://localhost:3000/api/getrandomuser
```

---

## Error Handling

All endpoints return consistent JSON error responses:

```json
{ "success": false, "message": "Descriptive error message" }
```

- `400` — Missing required fields or invalid input (e.g., non-numeric id)
- `404` — User not found
- `409` — Duplicate id conflict
- `500` — Server/database error

---

## Deployment (Render)

1. Push code to GitHub (ensure `.env` is in `.gitignore`)
2. Go to https://render.com → New → Web Service
3. Connect your GitHub repo
4. Settings:
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
5. Add environment variable: `MONGODB_URI` = your Atlas connection string
6. Click **Create Web Service**

Your live URL will be: `https://your-app-name.onrender.com`

> Make sure MongoDB Atlas Network Access allows `0.0.0.0/0` so Render's IPs are permitted.

---

## User Schema

Collection: `users` in database `UserList`

| Field | Type | Constraints |
|-------|------|-------------|
| id | Number | required, unique |
| email | String | required, must be valid email |
| username | String | optional |
