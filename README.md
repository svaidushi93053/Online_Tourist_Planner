# KT Online Tourist Planner

A full-stack web application for planning and booking travel packages online. Built with Spring Boot, React, H2 database, and an AI-powered chatbot via OpenRouter.

---

## Table of Contents

- [What This App Does](#what-this-app-does)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Prerequisites](#prerequisites)
- [Running the App](#running-the-app)
- [Demo Accounts](#demo-accounts)
- [Modules](#modules)
- [AI Chatbot Setup](#ai-chatbot-setup)
- [Email Setup](#email-setup)
- [Database Viewer](#database-viewer)
- [API Overview](#api-overview)

---

## What This App Does

KT Tourist Planner lets travellers browse, book and manage holiday packages online. Admins manage the entire operation — vehicles, packages, destinations, schedules and reports.

**End Users can:**
- Browse and search travel packages
- View full itineraries with destinations, food, accommodation and sightseeing details
- Book a package using a credit card
- Cancel bookings
- Get AI-powered trip suggestions via the chatbot

**Admins can:**
- Add / edit / delete vehicles (type, capacity, mileage, charges)
- Create and manage travel packages with destinations
- View all customer bookings and update their status
- Analyse revenue trends and top-performing packages via charts
- Export booking reports as CSV
- The system automatically prevents the same vehicle from being double-booked on overlapping dates

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Backend | Spring Boot 3.2, Spring MVC, Spring Security (JWT) |
| ORM | Spring Data JPA / Hibernate |
| Database | H2 (file-based, no install needed) |
| Frontend | React 18, Vite, Tailwind CSS |
| Charts | Recharts |
| Icons | Lucide React |
| AI Chatbot | OpenRouter API |
| Email | JavaMail (optional) |

---

## Project Structure

```
kt-tourist-planner/
├── backend/                        ← Spring Boot app
│   ├── pom.xml
│   └── src/main/java/com/kt/tourist/
│       ├── config/
│       │   ├── DataSeeder.java     ← Seeds demo data on first run
│       │   ├── SecurityConfig.java ← JWT + CORS config
│       │   └── GlobalExceptionHandler.java
│       ├── controller/             ← REST endpoints
│       │   ├── AuthController.java
│       │   ├── VehicleController.java
│       │   ├── PackageController.java
│       │   ├── BookingController.java
│       │   ├── AnalysisController.java
│       │   └── ChatbotController.java
│       ├── dto/                    ← Request/response objects
│       ├── model/                  ← JPA entities
│       │   ├── User.java
│       │   ├── Vehicle.java
│       │   ├── TravelPackage.java
│       │   ├── Destination.java
│       │   └── Booking.java
│       ├── repository/             ← Spring Data JPA interfaces
│       ├── security/               ← JWT filter + util
│       └── service/                ← Business logic
│
└── frontend/                       ← React app
    └── src/
        ├── App.jsx                 ← Routes
        ├── context/AuthContext.jsx ← Login state
        ├── services/api.js         ← Axios + token interceptor
        ├── components/
        │   ├── Navbar.jsx
        │   ├── ProtectedRoute.jsx
        │   └── chatbot/
        │       ├── ChatbotButton.jsx   ← Floating button
        │       └── ChatbotWindow.jsx   ← AI chat UI
        └── pages/
            ├── Login.jsx / Register.jsx
            ├── Packages.jsx            ← Browse + search
            ├── PackageDetail.jsx       ← Full itinerary view
            ├── BookingPage.jsx         ← Payment + confirm
            ├── MyBookings.jsx          ← User booking history
            ├── UserDashboard.jsx
            └── admin/
                ├── AdminDashboard.jsx
                ├── VehicleManagement.jsx
                ├── PackageManagement.jsx
                ├── DestinationManagement.jsx
                ├── AnalysisPage.jsx    ← Charts
                └── ReportsPage.jsx     ← Table + CSV export
```

---

## Prerequisites

| Tool | Version | Check |
|------|---------|-------|
| Java | 17 | `java -version` |
| Maven | 3.8+ | `mvn -version` |
| Node.js | 18+ | `node -v` |
| npm | 9+ | `npm -v` |

> **Mac only:** If `mvn -version` fails with a JAVA_HOME error, prefix every Maven command with:
> `JAVA_HOME=$(/usr/libexec/java_home -v 17)`

---

## Running the App

### Step 1 — Start the Backend

```bash
# Mac / Linux
cd kt-tourist-planner/backend
JAVA_HOME=$(/usr/libexec/java_home -v 17) ./mvnw spring-boot:run

# Windows
cd kt-tourist-planner\backend
mvnw.cmd spring-boot:run
```

First run downloads dependencies (~2 min). After that it starts in under 3 seconds.

You should see:
```
Tomcat started on port 8080
Started TouristPlannerApplication in 1.8 seconds
```

### Step 2 — Start the Frontend

Open a second terminal:

```bash
cd kt-tourist-planner/frontend
npm install        # only needed the first time
npm run dev
```

You should see:
```
VITE ready in 260ms
Local: http://localhost:5173/
```

### Step 3 — Open the App

Go to **http://localhost:5173** in your browser.

---

## Demo Accounts

Seeded automatically on first startup:

| Role  | Email         | Password  |
|-------|---------------|-----------|
| Admin | admin@kt.com  | Admin@123 |
| User  | user@kt.com   | User@123  |

---

## Modules

### Public (no login needed)
| Page | URL |
|------|-----|
| Browse packages | `/packages` |
| Package detail + itinerary | `/packages/:id` |

### User (login required)
| Page | URL |
|------|-----|
| Dashboard | `/dashboard` |
| Book a package | `/book/:id` |
| My bookings + cancel | `/my-bookings` |

### Admin (admin login required)
| Page | URL |
|------|-----|
| Admin dashboard | `/admin` |
| Vehicle management | `/admin/vehicles` |
| Package management | `/admin/packages` |
| Destination management | `/admin/packages/:id/destinations` |
| Analysis charts | `/admin/analysis` |
| Reports + CSV export | `/admin/reports` |

---

## AI Chatbot Setup

The floating **Travel AI** button appears on every page (bottom-right corner).

**Without a key** — the chatbot falls back to showing the top 3 packages from the database.

**With a key (recommended):**

1. Sign up at [https://openrouter.ai](https://openrouter.ai) — free tier available
2. Copy your API key
3. Open `backend/src/main/resources/application.properties`
4. Replace the placeholder:
   ```properties
   openrouter.api-key=YOUR_OPENROUTER_API_KEY_HERE
   ```
5. Restart the backend

The default model is `meta-llama/llama-3.1-8b-instruct:free` (free, no cost). You can change it to any model on OpenRouter:

```properties
openrouter.model=anthropic/claude-3-haiku
# or
openrouter.model=google/gemini-flash-1.5
```

**How it works:** The user types a travel request ("beach holiday for 5 days with family"), the backend sends all active packages as context to the AI, and it returns the top 3 best-matching packages with reasons and direct links to book.

---

## Email Setup

Email confirmation is disabled by default. To enable:

1. Create a Gmail App Password:
   - Go to your Google account → Security → 2-Step Verification → App Passwords
   - Generate a password for "Mail"

2. Edit `application.properties`:
   ```properties
   mail.enabled=true
   spring.mail.username=your-gmail@gmail.com
   spring.mail.password=xxxx-xxxx-xxxx-xxxx
   ```

3. Restart the backend. Users will receive a confirmation email after booking.

---

## Database Viewer

The H2 console lets you inspect all tables directly in your browser — no external tool needed.

1. Open **http://localhost:8080/h2-console**
2. Fill in:
   - **JDBC URL:** `jdbc:h2:file:./tourismdb`
   - **Username:** `sa`
   - **Password:** *(leave blank)*
3. Click Connect

Key tables: `USERS`, `VEHICLES`, `TRAVEL_PACKAGES`, `DESTINATIONS`, `BOOKINGS`

The database file (`tourismdb.mv.db`) is created in the `backend/` folder on first run and persists between restarts.

---

## API Overview

All endpoints are prefixed with `/api`. The frontend proxies these via Vite (`localhost:5173/api` → `localhost:8080/api`).

### Auth
| Method | Endpoint | Access |
|--------|----------|--------|
| POST | `/api/auth/register` | Public |
| POST | `/api/auth/login` | Public |

### Packages
| Method | Endpoint | Access |
|--------|----------|--------|
| GET | `/api/packages` | Public |
| GET | `/api/packages/:id` | Public |
| POST | `/api/packages` | Admin |
| PUT | `/api/packages/:id` | Admin |
| DELETE | `/api/packages/:id` | Admin |
| POST | `/api/packages/:id/destinations` | Admin |
| PUT | `/api/packages/destinations/:id` | Admin |
| DELETE | `/api/packages/destinations/:id` | Admin |

### Vehicles
| Method | Endpoint | Access |
|--------|----------|--------|
| GET | `/api/vehicles` | Admin |
| GET | `/api/vehicles/available?startDate=&endDate=` | Auth |
| POST | `/api/vehicles` | Admin |
| PUT | `/api/vehicles/:id` | Admin |
| DELETE | `/api/vehicles/:id` | Admin |

### Bookings
| Method | Endpoint | Access |
|--------|----------|--------|
| POST | `/api/bookings` | User |
| GET | `/api/bookings/my` | Auth |
| GET | `/api/bookings` | Admin |
| PUT | `/api/bookings/:id/confirm` | Admin |
| PUT | `/api/bookings/:id/cancel` | Auth |

### Analysis (Admin only)
| Method | Endpoint |
|--------|----------|
| GET | `/api/analysis/stats` |
| GET | `/api/analysis/revenue?year=2026` |
| GET | `/api/analysis/top-packages` |
| GET | `/api/analysis/vehicle-utilization` |

### Chatbot
| Method | Endpoint | Access |
|--------|----------|--------|
| POST | `/api/chatbot/suggest` | Public |
