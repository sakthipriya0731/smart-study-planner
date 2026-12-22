# Smart Study Planner

A full-stack MERN web application where students can plan study sessions, set reminder times, and track daily learning progress.

## Live Links
- Frontend: https://smart-study-planner-six-alpha.vercel.app
- Backend API: https://smart-study-planner-x155.onrender.com
- GitHub: https://github.com/sakthipriya0731/smart-study-planner

Note: The backend is on a free plan, so the first request may take up to 50 seconds.

## Features
- Register, login and logout with JWT authentication
- Passwords hashed with bcrypt
- Add, view, edit and delete study sessions
- Mark a session as Completed or back to Pending
- Dashboard showing today's sessions
- Reminder highlighting: Due Now and Overdue labels
- Daily progress summary (completed vs total sessions, total minutes completed)
- Protected dashboard (login required)
- Each user can access only their own sessions
- Form validation (frontend and backend)

## Technologies Used
- Frontend: React (Vite), React Router, Fetch API
- Backend: Node.js, Express
- Database: MongoDB Atlas with Mongoose
- Authentication: JWT, bcrypt
- Deployment: Vercel (frontend), Render (backend)
- Tools: VS Code, Postman, GitHub, AI assistant

## Setup Steps
1. Clone the repository:
   git clone https://github.com/sakthipriya0731/smart-study-planner.git
2. Backend:
   cd server
   npm install
   Create a .env file (see below)
   npx nodemon server.js
3. Frontend (new terminal):
   cd client
   npm install
   Create a .env file (see below)
   npm run dev
4. Open http://localhost:5173

## Environment Variables (names only)
server/.env
- MONGO_URI
- JWT_SECRET
- PORT

client/.env
- VITE_API_URL

## API Endpoints
Auth
- POST /api/auth/register : create a new user
- POST /api/auth/login : login and get a JWT token

Study sessions (JWT token required)
- POST /api/sessions : add a session
- GET /api/sessions : get my sessions
- GET /api/sessions/:id : get one session
- PUT /api/sessions/:id : update a session (including status)
- DELETE /api/sessions/:id : delete a session

Test login request (Postman):
POST /api/auth/login
Body: { "email": "user@example.com", "password": "yourpassword" }

## Screenshots
### Login
![Login](screenshots/login.png)

### Register
![Register](screenshots/register.png)

### Dashboard
![Dashboard](screenshots/dashboard.png)

### Add Session
![Add Session](screenshots/add-session.png)

### Protected API (JWT required)
![Protected API](screenshots/postman.png)

## AI Usage
AI tools were used for code generation, debugging and writing the README.

Sample prompts and what I changed or checked:
1. Prompt: "Convert my axios api.js to the Fetch API using async/await and read the base URL from a .env file."
   Note: I tested login and all session requests in the browser, and added the VITE_API_URL variable myself.
2. Prompt: "Update my Dashboard with edit, a Mark Pending toggle, today's sessions and a daily progress summary."
   Note: I checked the Due Now and Overdue labels with sessions on different dates and times.
3. Prompt: "I get a Mongoose warning about the new option in findOneAndUpdate. How do I fix it?"
   Note: I replaced { new: true } with { returnDocument: 'after' } and confirmed the warning was gone.
4. Prompt: "Git push gives 403 permission denied. How do I fix it?"
   Note: The repo and my logged in account were different, so I moved the repo to my own account and pushed again.