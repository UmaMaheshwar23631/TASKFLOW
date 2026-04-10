# ✅ TaskFlow

A full-stack MERN task management app for small teams. Create, assign, and track tasks with a clean UI and JWT-authenticated REST API.

---

## Tech Stack

| Layer | Tech |
|---|---|
| Frontend | React 18, React Router v6, Axios, Vite |
| Backend | Node.js, Express 5 |
| Database | MongoDB + Mongoose |
| Auth | JWT (jsonwebtoken + bcryptjs) |
| Testing | Jest + Supertest (API), Vitest + RTL (UI) |
| Deploy | Render (API) + Vercel (frontend) + MongoDB Atlas |

---

## Project Structure

```
taskflow/
├── server/
│   ├── controllers/       # Business logic
│   │   ├── authController.js
│   │   └── taskController.js
│   ├── middleware/
│   │   └── auth.js        # JWT protect middleware
│   ├── models/
│   │   ├── User.js
│   │   └── Task.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── tasks.js
│   │   └── users.js
│   ├── __tests__/
│   │   └── api.test.js
│   ├── index.js           # Express entry point
│   ├── .env.example
│   └── package.json
├── client/
│   ├── src/
│   │   ├── api/
│   │   │   └── axios.js   # Axios instance + interceptors
│   │   ├── components/
│   │   │   ├── Navbar.jsx
│   │   │   ├── ProtectedRoute.jsx
│   │   │   └── TaskModal.jsx
│   │   ├── context/
│   │   │   └── AuthContext.jsx
│   │   ├── pages/
│   │   │   ├── Login.jsx
│   │   │   ├── Register.jsx
│   │   │   ├── Dashboard.jsx
│   │   │   └── Tasks.jsx
│   │   ├── test/
│   │   │   ├── setup.js
│   │   │   └── Login.test.jsx
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── index.html
│   ├── vite.config.js
│   ├── .env.example
│   └── package.json
├── .gitignore
├── package.json           # Root scripts with concurrently
└── README.md
```

---

## Local Setup

### Prerequisites
- Node.js 18+
- A free [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) account

### 1. Clone and install

```bash
git clone https://github.com/yourname/taskflow.git
cd taskflow
npm install           # installs concurrently at root
npm run install:all   # installs server + client deps
```

### 2. Configure environment variables

**Server** — copy and fill in:
```bash
cp server/.env.example server/.env
```
```env
PORT=5000
MONGO_URI=mongodb+srv://<user>:<pass>@cluster0.xxxxx.mongodb.net/taskflow
JWT_SECRET=change_this_to_a_long_random_string
NODE_ENV=development
CLIENT_URL=http://localhost:5173
```

**Client** — copy and fill in:
```bash
cp client/.env.example client/.env
```
```env
VITE_API_URL=http://localhost:5000/api
```

> **MongoDB Atlas setup:**
> 1. Create a free cluster at atlas.mongodb.com
> 2. Create a database user under *Database Access*
> 3. Add `0.0.0.0/0` to *Network Access*
> 4. Copy the connection string from *Connect → Drivers*

### 3. Run in development

```bash
npm run dev
```

This starts both servers with `concurrently`:
- API: http://localhost:5000
- Frontend: http://localhost:5173

---

## API Reference

All task routes require `Authorization: Bearer <token>` header.

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | /api/auth/register | ✗ | Register new user |
| POST | /api/auth/login | ✗ | Login, returns JWT |
| GET | /api/auth/me | ✓ | Get current user |
| GET | /api/tasks | ✓ | List user's tasks |
| POST | /api/tasks | ✓ | Create task |
| GET | /api/tasks/:id | ✓ | Get single task |
| PATCH | /api/tasks/:id | ✓ | Update task (owner only) |
| DELETE | /api/tasks/:id | ✓ | Delete task (owner only) |
| GET | /api/users | ✓ | List all users (for assignee) |

### Task object

```json
{
  "_id": "...",
  "title": "Build login page",
  "description": "Include email + password fields",
  "status": "in-progress",
  "priority": "high",
  "dueDate": "2025-02-01T00:00:00.000Z",
  "owner": { "_id": "...", "name": "Alice", "email": "alice@example.com" },
  "assignee": { "_id": "...", "name": "Bob", "email": "bob@example.com" },
  "createdAt": "...",
  "updatedAt": "..."
}
```

---

## Running Tests

```bash
# API tests (Jest + Supertest)
npm run test:server

# UI tests (Vitest + React Testing Library)
npm run test:client
```

---

## Build for Production

```bash
# Build the React app
npm run build:client
# Output is in client/dist/ — deploy this to Vercel

# Start the production server
npm run start:server
```

---

## Deployment (Free Tier)

### Backend → Render
1. Push code to GitHub
2. Create a new *Web Service* on [render.com](https://render.com)
3. Set *Root Directory* to `server`
4. *Build command:* `npm install`
5. *Start command:* `node index.js`
6. Add environment variables from `server/.env`

### Frontend → Vercel
1. Import the repo on [vercel.com](https://vercel.com)
2. Set *Root Directory* to `client`
3. Add `VITE_API_URL=https://your-app.onrender.com/api`
4. Deploy

---

## Security Notes

- Passwords hashed with bcryptjs (10 salt rounds)
- JWT expires in 7 days
- Task mutations (edit/delete) restricted to the owner
- CORS configured to allow only the frontend origin
- Input validated on both client and server

---

## Suggested Next Features

- [ ] Drag-and-drop Kanban board (`react-beautiful-dnd`)
- [ ] Task comments
- [ ] Email notifications (Nodemailer)
- [ ] Team/workspace concept
- [ ] Dark mode

---

## License

MIT
