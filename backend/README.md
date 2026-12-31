# CareerCraft Spring Boot API

CareerCraft's backend is a Java 25 / Spring Boot REST API backed by MySQL. It provides database-backed registration and login, JWT-protected profiles and resume CRUD, rule-based skill gap analysis, analysis history, and learning recommendations. Passwords use BCrypt. Skill analysis is deterministic and does not call an AI service.

## Prerequisites

- Java 25 or later
- Maven 3.9+
- MySQL 8+
- A MySQL database and restricted application user

Create the database and application user in MySQL Workbench or the MySQL shell. Choose and keep your own local password:

```sql
CREATE DATABASE career_builder CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'careercraft_app'@'localhost' IDENTIFIED BY 'replace-with-a-private-password';
GRANT ALL PRIVILEGES ON career_builder.* TO 'careercraft_app'@'localhost';
```

Copy `.env.example` to `.env` and replace the MySQL password and JWT secret. Do not commit `.env`. Generate a JWT secret locally with:

```powershell
node -e "console.log(require('node:crypto').randomBytes(48).toString('base64'))"
```

Spring Boot does not read `.env` automatically. Set these variables in your terminal before starting it, or configure them in your IDE's run configuration:

```powershell
$env:MYSQL_HOST = "127.0.0.1"
$env:MYSQL_PORT = "3306"
$env:MYSQL_DATABASE = "career_builder"
$env:MYSQL_USER = "careercraft_app"
$env:MYSQL_PASSWORD = "<your local MySQL password>"
$env:JWT_SECRET = "<your generated Base64 secret>"
$env:CORS_ALLOWED_ORIGINS = "http://localhost:5173,http://127.0.0.1:5173,http://localhost:3000"
```

Optional Google login requires setting `GOOGLE_CLIENT_ID` to the same Web OAuth client ID used by the frontend. Add `http://localhost:5173` and `http://127.0.0.1:5173` as authorized JavaScript origins in Google Cloud Console.

## Run

From the `backend` directory:

```powershell
mvn spring-boot:run
```

The API listens on `http://localhost:8080`. In another terminal, run the React frontend:

```powershell
cd ..\frontend
npm install
npm run dev
```

Vite forwards `/api` requests to port 8080. The frontend can also use `VITE_API_BASE_URL` to target a separately hosted API.

## Test

```powershell
mvn test
mvn package
```

Tests use an isolated in-memory H2 database; actual MySQL connection and persistence require the local MySQL settings above.

See [API_DOCUMENTATION.md](./API_DOCUMENTATION.md) for routes and request shapes.

 
## Deploy the API and MySQL database

The GitHub Pages workflow publishes only the frontend. To enable sign-up, login, resume persistence, and skill-gap API calls online, deploy this Spring Boot service and a MySQL database separately.

This repository includes `backend/Dockerfile`. On Railway, create a project with:
1. A MySQL database service.
2. A GitHub repository service connected to this repository, with the service Root Directory set to `/backend`. Railway will use the Dockerfile in that directory.

Add these backend service variables. Replace the MySQL service reference name with the exact name shown on your Railway project canvas (for example, `MySQL`):

```text
MYSQL_HOST=${{MySQL.MYSQLHOST}}
MYSQL_PORT=${{MySQL.MYSQLPORT}}
MYSQL_DATABASE=${{MySQL.MYSQLDATABASE}}
MYSQL_USER=${{MySQL.MYSQLUSER}}
MYSQL_PASSWORD=${{MySQL.MYSQLPASSWORD}}
MYSQL_SSL=false
JWT_SECRET=<generate a strong random Base64 secret>
CORS_ALLOWED_ORIGINS=https://tanmay7219.github.io
```

Keep the MySQL service private inside the same Railway project. Do not commit database passwords or JWT secrets to GitHub.

After Railway generates a public API domain, add these repository Actions variables under Settings → Secrets and variables → Actions → Variables:

- `VITE_API_BASE_URL`: the backend public URL ending in `/api`, for example `https://your-api-domain.up.railway.app/api`.
- `VITE_GOOGLE_CLIENT_ID`: optional Google OAuth web client ID. Leave it unset if Google sign-in is not configured.

Then rerun the `Deploy CareerCraft Frontend to GitHub Pages` workflow. Confirm the API health endpoint returns `{"status":"ok","database":"connected"}` at `<backend-domain>/api/health`.

The API health endpoint checks the database connection. A successful frontend deployment alone does not mean these backend features are online.
