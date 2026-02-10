# StaffCare

StaffCare is a full-stack staff management app for tracking household or small-team staff records, attendance, extra work, expenditures, and salary calculations. The project includes a React frontend, an Express API, MongoDB persistence, and Docker Compose support for local or server deployment.

## Features

- Staff directory with support for fixed and component-based salary structures
- Attendance and absence tracking
- Extra work recording
- Expenditure tracking
- Salary dashboard and salary calculation views
- REST API backed by MongoDB
- Dockerized frontend, backend, and database services

## Tech Stack

- Frontend: React, Vite, React Router, Lucide React
- Backend: Node.js, Express, Mongoose
- Database: MongoDB
- Deployment: Docker and Docker Compose

## Project Structure

```text
staffcare/
├── frontend/          # React + Vite client
├── server/            # Express API and MongoDB models
├── docker-compose.yml # Local Docker stack
├── docker-compose.hub.yml
├── .env.example       # Environment variable template
└── README.md
```

## Prerequisites

- Node.js 20 or newer
- npm
- MongoDB, if running without Docker
- Docker and Docker Compose, if running the containerized stack

## Environment Setup

Create a local `.env` file from the example:

```bash
cp .env.example .env
```

Update the values as needed:

```env
MONGO_PORT=27017
SERVER_PORT=3006
FRONTEND_PORT=5006
SERVER_INTERNAL_PORT=5000
MONGODB_URI=mongodb://db:27017/staffcare
VITE_API_URL=/api
VITE_DEV_SERVER_PORT=3006
VITE_DEV_API_TARGET=http://localhost:3006
```

## Run With Docker

From the repository root:

```bash
docker compose up --build
```

Default service URLs:

- Frontend: `http://localhost:5006`
- Backend API: `http://localhost:3006/api`
- MongoDB: `mongodb://localhost:27017`

To stop the stack:

```bash
docker compose down
```

To remove persisted MongoDB data as well:

```bash
docker compose down -v
```

## Run Locally Without Docker

Start MongoDB locally first, then install and run the backend:

```bash
cd server
npm install
npm run dev
```

In another terminal, install and run the frontend:

```bash
cd frontend
npm install
npm run dev
```

The frontend dev server reads the root `.env` file and proxies `/api` requests to `VITE_DEV_API_TARGET`.

## API Routes

The backend exposes these route groups:

- `GET /api/staff`
- `/api/absences`
- `/api/extra-works`
- `/api/expenditures`

Route handlers are organized in `server/routes` and `server/controllers`.

## Available Scripts

Backend scripts:

```bash
npm run dev
npm start
```

Frontend scripts:

```bash
npm run dev
npm run build
npm run preview
```

## Deployment Notes

- Use `.env.example` as the starting point for server configuration.
- For Docker deployments, the backend connects to the `db` service using `MONGODB_URI=mongodb://db:27017/staffcare`.
- For deployments where MongoDB runs on the host outside Docker, use `EXTERNAL_MONGODB_URI` or set `MONGODB_URI` to the correct host-accessible MongoDB connection string.

## License

No license has been specified yet.
