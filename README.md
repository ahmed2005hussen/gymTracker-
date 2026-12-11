# 🏋️ Hadidy - Gym Tracker

A full-stack gym tracker: a **Java 21 / Spring Boot 4** REST API secured with **JWT**, and a **React + Vite** frontend.
Track workout plans, training days and exercises, diet plans and meals with macros, supplements, your body stats and your gym membership.

---

## 📸 Screenshots

### Overview
The bar loads one plate per thing you've built (red = workout plans, green = diet plans, yellow = supplements). Below it: today's session picked from your split, days left on your membership and your BMI on a scale.
<p align="center"><img src="images/dashboard.png" width="900"></p>

### Training day: tick off sets while you train
Every exercise shows one button per set. Tap them as you go and the session progress fills up (saved in the browser for today).
<p align="center"><img src="images/exercises.png" width="900"></p>

### Workout plans and training days
<p align="center"><img src="images/workouts.png" width="900"></p>
<p align="center"><img src="images/workout-days.png" width="900"></p>

### Diet plan: meals on a timeline with daily macros
<p align="center"><img src="images/diet.png" width="900"></p>

### Supplements
<p align="center"><img src="images/supplements.png" width="900"></p>

### Profile and membership
<p align="center"><img src="images/profile.png" width="900"></p>

### Dark mode
<p align="center"><img src="images/dashboard-dark.png" width="900"></p>
<p align="center"><img src="images/exercises-dark.png" width="900"></p>

### Login and dialogs
<p align="center"><img src="images/login.png" width="900"></p>
<p align="center"><img src="images/add-plan-modal.png" width="900"></p>

### Mobile
<p align="center">
  <img src="images/dashboard-mobile.png" width="300">
  <img src="images/exercises-mobile.png" width="300">
</p>

### API documentation (Swagger)
<p align="center">
  <img src="images/swagger1.png" width="48%">
  <img src="images/swagger2.png" width="48%">
</p>
<p align="center">
  <img src="images/swagger3.png" width="48%">
  <img src="images/swagger4.png" width="48%">
</p>

---

## ✨ Features

**Backend**
- 🔐 JWT authentication (register / login → Bearer token), stateless Spring Security
- 🛡️ BCrypt passwords + breached-password check (HaveIBeenPwned, fails open when offline)
- 👤 Profile with BMI (height in cm or m) and gym membership dates and price
- 💪 Workout plans → training days → exercises (sets × reps)
- 🥗 Diet plans → meals (calories, protein, carbs, fats, time, recipe)
- 💊 Supplements with price
- 🔒 Every resource is scoped to the logged-in user
- 🧾 Auditing (`createdBy`, `createdAt`, `updatedBy`, `updatedAt`) with the real username
- 🔢 API versioning via media type (`Accept: application/vnd.hadidy+json;v=1.0`), defaults to 1.0
- ⚠️ Global exception handling with consistent `{ "message": ... }` JSON errors
- 🗑️ Cascade delete (deleting a plan removes its days, exercises or meals)
- 📖 Swagger UI with a JWT "Authorize" button

**Frontend**
- React 19 + React Router, no UI kit: hand-written CSS
- Overview with today's session (rotates through your split), membership ring and BMI scale
- Set-by-set session tracking on each training day
- Meals on a daily timeline with calorie and macro totals
- Full CRUD for every module, two-step delete, toast confirmations, loading skeletons
- Light and dark mode
- Responsive down to phones, keyboard focus styles, respects reduced motion

---

## 🛠️ Tech Stack

| Layer | Tech |
|---|---|
| Backend | Java 21, Spring Boot 4, Spring MVC, Spring Security, Spring Data JPA, Hibernate, Validation, Lombok |
| Auth | JWT (jjwt 0.13) |
| Database | MySQL (H2 for quick local runs and tests) |
| Docs | springdoc-openapi / Swagger UI |
| Frontend | React 19, React Router 7, Vite |
| Tools | Maven, Docker Compose, Postman, IntelliJ IDEA |

---

## ⚙️ Getting Started

### 1. Clone
```bash
git clone https://github.com/ahmed2005hussen/gymTracker-.git
cd gymTracker-
```

### 2. Start the backend

**Option A: MySQL with Docker**
```bash
docker compose up -d          # MySQL on localhost:3306 (root / root, db: hadidy)
./mvnw spring-boot:run
```

**Option B: your own MySQL.** Set these env variables (defaults in brackets):
`MYSQLHOST` (localhost), `MYSQLPORT` (3306), `MYSQL_DATABASE` (hadidy), `MYSQLUSER` (root), `MYSQLPASSWORD` (root).

**Option C: no database install (in-memory H2)**
```bash
./mvnw spring-boot:run -Dspring-boot.run.profiles=h2
```

The API runs on **http://localhost:8080**, Swagger on **http://localhost:8080/ahmed-ui.html**.

| Env variable | What it does | Default |
|---|---|---|
| `JWT_SECRET` | Signing key, at least 32 characters. **Change it in production.** | dev value |
| `JWT_EXPIRATION_MS` | Token lifetime | `86400000` (24 h) |
| `CORS_ALLOWED_ORIGINS` | Comma separated origins | `http://localhost:5173` |

### 3. Start the frontend
```bash
cd frontend
npm install
npm run dev                   # http://localhost:5173
```
Vite proxies `/api` to `http://localhost:8080` (change it with `VITE_BACKEND_URL`).

### 4. Run the tests
```bash
./mvnw test
```

---

## 🔐 Authentication

```http
POST /api/auth/register
Content-Type: application/json

{ "username": "ahmed", "password": "myStrongPass123" }
```

```json
{
  "token": "eyJhbGciOiJIUzI1NiJ9...",
  "tokenType": "Bearer",
  "username": "ahmed",
  "expiresInMs": 86400000
}
```

`POST /api/auth/login` takes the same body and returns the same response.
Send the token on every other request:

```http
Authorization: Bearer eyJhbGciOiJIUzI1NiJ9...
```

---

## 📡 REST API

All endpoints are under `/api` and need a Bearer token unless marked public.

| Method | Endpoint | Description |
|---|---|---|
| POST | `/auth/register` | Register and get a token (public) |
| POST | `/auth/login` | Login and get a token (public) |
| POST | `/users/register` | Register without a token (public, kept for old clients) |
| PATCH | `/users/me/password` | Change password `{ oldPass, newPass }` |
| GET / PATCH | `/users/me/profile` | Read / update profile |
| GET / POST | `/workout-plan` | List / create workout plans |
| GET / PATCH / DELETE | `/workout-plan/{id}` | One workout plan |
| GET / POST | `/workout-plans/{planId}/days` | List / create training days |
| GET / PATCH / DELETE | `/workout-plans/{planId}/days/{dayId}` | One training day |
| GET / POST | `/workout-plans/{planId}/days/{dayId}/exercises` | List / create exercises |
| GET / PATCH / DELETE | `/workout-plans/{planId}/days/{dayId}/exercises/{id}` | One exercise |
| GET / POST | `/diet-plans` | List / create diet plans |
| GET / PATCH / DELETE | `/diet-plans/{id}` | One diet plan |
| GET / POST | `/diet-plans/{dietPlanId}/meals` | List / create meals |
| GET / PATCH / DELETE | `/diet-plans/{dietPlanId}/meals/{id}` | One meal |
| GET / POST | `/supplements` | List / create supplements |
| GET / PATCH / DELETE | `/supplements/{id}` | One supplement |

Errors always look like:
```json
{ "message": "name: must not be blank" }
```

---

## 🏗️ Architecture

```text
React (Vite :5173) ──/api──▶ JwtAuthenticationFilter ──▶ Controller ──▶ Service ──▶ Repository ──▶ MySQL
                                   (Spring Security)
```

## 📂 Project Structure

```text
├── docker-compose.yml          MySQL for local development
├── frontend/                   React + Vite app
│   └── src/
│       ├── components/         Layout, plates & barbell, dialogs, generic list page
│       ├── lib/                API client, auth context, hooks
│       └── pages/              Login, Overview, Workouts, Diet, Supplements, Profile
└── src/main/java/com/ahmed/Hadidy
    ├── audit/                  Auditing base entity + auditor
    ├── auth/                   Register / login (JWT)
    ├── config/                 Web (prefix + versioning), OpenAPI
    ├── security/               Security config, auth provider, JWT util + filter
    ├── exception/              Custom exceptions + global handler
    ├── user/  profile/
    ├── workoutPlan/  workoutDay/  exercise/
    └── diet/  meal/  supplement/
```

---

## 🚀 Next up

- Refresh tokens
- Role-based endpoints for admins
- Image uploads instead of image URLs
- Progress tracking (weights lifted over time)
- AOP logging
- Integration tests and a CI pipeline
- Dockerfile for the app itself

---

## 👨‍💻 Author

**Ahmed Hussein**

- GitHub: https://github.com/ahmed2005hussen
- LinkedIn: https://linkedin.com/in/ahmed-elsherif-119b60337
