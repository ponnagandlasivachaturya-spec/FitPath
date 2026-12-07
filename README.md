# FitPath — Personalized Fitness & Wellness Platform

![React](https://img.shields.io/badge/React-18-61DAFB?logo=react)
![Node.js](https://img.shields.io/badge/Node.js-Express-339933?logo=nodedotjs)
![PostgreSQL](https://img.shields.io/badge/Database-PostgreSQL-4169E1?logo=postgresql)
![Render](https://img.shields.io/badge/Hosting-Render-46E3B7?logo=render)
![Status](https://img.shields.io/badge/Status-Deployed-success)
![Platform](https://img.shields.io/badge/Platform-Desktop%20%7C%20Mobile-blue)

## 1. Project Information

| Category | Details |
|---|---|
| Project Title | FitPath — Personalized Fitness & Wellness Platform |
| University | Clark University |
| Program | Master of Science in Computer Science |
| Course | MSCS 3999 — Capstone Project |
| Professor | Sufyan Almajali |
| Team | Team 8 |
| Team Members | Siva Chaturya Ponnagandla, Shreeja Gudiseva |
| Development Methodology | Agile — Sprint-Based Development |
| Semester | Fall 2026 |
| Project Status | Successfully Deployed and Functional |

## 2. Live Application and Deployment

FitPath is deployed on Render and accessible through desktop, tablet, and mobile browsers without requiring a local development environment.

| Resource | Link |
|---|---|
| Live Web Application | [Launch FitPath](https://fitpath-web.onrender.com) |
| Backend API Status | [Check Backend Health](https://fitpath-api-1zbl.onrender.com/api/health) |
| Backend API Base URL | `https://fitpath-api-1zbl.onrender.com` |
| GitHub Repository | [View Repository](https://github.com/ponnagandlasivachaturya-spec/FitPath) |
| Complete Source Code | [Download ZIP](https://github.com/ponnagandlasivachaturya-spec/FitPath/archive/refs/heads/main.zip) |
| Deployment Documentation | [DEPLOYMENT.md](docs/DEPLOYMENT.md) |
| Testing Documentation | [TEST_REPORT.md](docs/TEST_REPORT.md) |

**Backend Note:** The backend is a REST API and does not serve a web page at its root URL. Use the `/api/health` endpoint to verify backend availability.


### Accessing the Application

1. Open the live FitPath application.
2. Select Sign Up to create a new account.
3. Log in using your registered credentials.
4. Explore the dashboard and fitness tracking features.
5. Record workouts, meals, water intake, and sleep.
6. Access your account from another supported device.

The deployed application uses a cloud-hosted PostgreSQL database, allowing users to access their saved information across devices.

**Hosting Note:** FitPath uses Render's free hosting services. The initial request may take longer after periods of inactivity because the backend service may need to restart.

## 3. Project Overview

FitPath is a full-stack fitness and wellness management platform designed to help individuals monitor their daily health activities and track progress toward personalized fitness goals.

The application provides a centralized environment for tracking workouts, nutrition, hydration, sleep, personal information, and fitness goals.

An interactive dashboard presents daily progress and weekly activity trends, helping users understand their fitness habits and maintain consistency.

FitPath integrates a responsive React frontend, an Express REST API, and a PostgreSQL database to provide a functional, persistent, and accessible web application.

## 4. Problem Statement

Managing fitness and wellness activities across multiple applications can make it difficult for individuals to maintain consistent records and understand their overall progress.

Users may need separate tools to monitor exercise, nutrition, hydration, sleep, and personal goals.

FitPath addresses this problem by integrating these essential wellness tracking features into a single platform with personalized accounts, centralized data storage, and visual progress monitoring.

## 5. Project Objectives

- Develop a centralized fitness and wellness tracking platform.
- Implement user registration and authentication.
- Provide personalized profiles and editable fitness goals.
- Enable workout, nutrition, hydration, and sleep tracking.
- Visualize daily progress and weekly activity trends.
- Maintain persistent, user-specific data using PostgreSQL.
- Support responsive layouts across different screen sizes.
- Implement automated testing and continuous integration.
- Deploy the application to a cloud-hosted environment.
- Maintain organized source code and technical documentation.

## 6. Key Features

| Module | Functionality |
|---|---|
| User Authentication | Registration, login, logout, and JWT-based authentication |
| Dashboard | Daily progress indicators and weekly activity charts |
| Workout Tracking | Record activity type, duration, and calories burned |
| Nutrition Tracking | Record meals, calories, protein, carbohydrates, and fats |
| Hydration Tracking | Monitor daily water consumption |
| Sleep Tracking | Record and monitor daily sleep duration |
| User Profile | Manage name, bio, age, height, weight, and BMI |
| Personalized Goals | Configure calorie, hydration, sleep, and activity targets |
| Data Persistence | Store and retrieve user-specific records using PostgreSQL |
| Responsive Design | Support desktop, tablet, and mobile screen sizes |
| Appearance | Light and dark mode support |

## 7. Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React 18 |
| Build Tool | Vite |
| Data Visualization | Chart.js |
| Backend | Node.js, Express.js |
| API Architecture | REST API |
| Database | PostgreSQL |
| Authentication | JSON Web Tokens (JWT) |
| Password Protection | bcrypt |
| Frontend Testing | Vitest |
| Backend Testing | Node.js Test Runner |
| End-to-End Testing | Playwright |
| Code Quality | ESLint |
| Version Control | Git and GitHub |
| Continuous Integration | GitHub Actions |
| Cloud Deployment | Render |
| Project Management | Agile and Trello |

## 8. System Architecture

FitPath follows a three-tier architecture consisting of the presentation layer, application layer, and data layer.

```mermaid
flowchart TD
    A["Desktop Browser"] --> C["React Frontend"]
    B["Mobile Browser"] --> C
    C -->|"HTTPS / REST API / JWT"| D["Node.js + Express Backend"]
    D -->|"SQL Queries"| E[("PostgreSQL Database")]
    E -->|"Stored User Data"| D
    D -->|"JSON Responses"| C
```

### Presentation Layer

The React frontend provides responsive user interfaces, forms, interactive dashboards, progress indicators, and data visualization.

### Application Layer

The Express backend processes API requests, authenticates users, validates data, applies application logic, and communicates with PostgreSQL.

### Data Layer

PostgreSQL stores user accounts, profiles, fitness goals, workouts, meals, hydration records, and sleep records.

## 9. Cloud Deployment Architecture

```mermaid
flowchart TD
    U["Desktop and Mobile Users"]
    F["Render Static Site - React Frontend"]
    B["Render Web Service - Express API"]
    D[("Render PostgreSQL Database")]
    G["GitHub Repository"]

    U -->|"HTTPS"| F
    F -->|"REST API + JWT"| B
    B -->|"Database Connection"| D
    G -->|"Deployment Source"| F
    G -->|"Deployment Source"| B
```

| Component | Deployment Environment |
|---|---|
| Frontend | Render Static Site |
| Backend | Render Web Service |
| Database | Render PostgreSQL |
| Deployment Configuration | render.yaml |
| Source Repository | GitHub main branch |

The application does not require the developers' local computers, VS Code, pgAdmin, or locally running development servers to remain active.

## 10. Project Directory Structure

```text
FitPath/
├── .github/
│   └── workflows/
│       └── ci.yml
├── backend/
│   └── Express API and database implementation
├── frontend/
│   └── React application and frontend tests
├── docs/
│   ├── DEPLOYMENT.md
│   └── TEST_REPORT.md
├── .gitignore
├── README.md
└── render.yaml
```

Additional component-specific documentation:

- [Frontend Documentation](frontend/README.md)
- [Backend Documentation](backend/README.md)
- [Deployment Guide](docs/DEPLOYMENT.md)
- [Test Report](docs/TEST_REPORT.md)

## 11. Database Design

The PostgreSQL database uses relational tables to organize user information and fitness records.

```mermaid
erDiagram
    users ||--|| profiles : has
    users ||--|| goals : has
    users ||--o{ workouts : logs
    users ||--o{ meals : logs
    users ||--o{ water_logs : logs
    users ||--o{ sleep_logs : logs

    users {
        int id PK
        string name
        string email UK
        string password_hash
    }

    profiles {
        int user_id PK,FK
        string bio
        int age
        float height_cm
        float weight_kg
    }

    goals {
        int user_id PK,FK
        int calories
        int water_ml
        float sleep_hours
        int weekly_active_min
    }

    workouts {
        int id PK
        int user_id FK
        string activity
        int minutes
        int calories
        date logged_on
    }

    meals {
        int id PK
        int user_id FK
        string name
        int calories
        float protein_g
        float carbs_g
        float fat_g
        date logged_on
    }

    water_logs {
        int id PK
        int user_id FK
        int amount_ml
        date logged_on
    }

    sleep_logs {
        int id PK
        int user_id FK
        float hours
        date logged_on
    }
```

### Database Integrity

- Primary and foreign keys maintain relational consistency.
- Unique email addresses prevent duplicate account registrations.
- User-specific queries associate fitness records with authenticated users.
- Database constraints reject invalid values.
- Workout duration must be greater than zero.
- Sleep duration must be between 0 and 24 hours.
- Deleting a user removes associated records through database relationships.

## 12. REST API Documentation

All endpoints except registration, login, and health checks require authentication using the following header:

```http
Authorization: Bearer <token>
```

| Method | Endpoint | Description |
|---|---|---|
| GET | /api/health | Check API availability |
| POST | /api/auth/register | Register a new user |
| POST | /api/auth/login | Authenticate an existing user |
| GET | /api/me | Retrieve user profile |
| PUT | /api/me | Update user profile |
| GET | /api/goals | Retrieve fitness goals |
| PUT | /api/goals | Update fitness goals |
| GET | /api/workouts | Retrieve workout records |
| POST | /api/workouts | Create a workout record |
| DELETE | /api/workouts/:id | Delete a workout record |
| GET | /api/meals | Retrieve nutrition records |
| POST | /api/meals | Create a meal record |
| DELETE | /api/meals/:id | Delete a meal record |
| GET | /api/water | Retrieve hydration records |
| POST | /api/water | Create a hydration record |
| DELETE | /api/water/:id | Delete a hydration record |
| GET | /api/sleep | Retrieve sleep records |
| PUT | /api/sleep | Create or update daily sleep |
| GET | /api/dashboard | Retrieve dashboard statistics |

### Request Data

- Registration: name, email, password
- Login: email, password
- Profile: name, bio, age, height_cm, weight_kg
- Goals: calories, water_ml, sleep_hours, weekly_active_min
- Workouts: activity, minutes, calories
- Meals: name, calories, protein_g, carbs_g, fat_g
- Hydration: amount_ml
- Sleep: hours

List endpoints support the `days` query parameter, with a maximum of 90 days.

Read requests support `today=YYYY-MM-DD`, while write requests accept an optional `date` value to accommodate the user's local date.

API errors are returned in JSON format:

```json
{
  "error": "Error message"
}
```

## 13. Authentication and Security

FitPath implements the following security mechanisms:

- Password hashing using bcrypt.
- JWT-based user authentication.
- Protected REST API endpoints.
- User-specific database queries.
- Input validation and database constraints.
- Environment variables for sensitive configuration.
- HTTPS communication in the deployed environment.
- Seven-day authentication token expiration.

Database credentials and JWT secrets are not intended to be committed to the public repository.

The current implementation is an academic capstone application. Additional security improvements are recommended before large-scale production use.

## 14. Local Installation and Setup

### Prerequisites

- Node.js 20 or newer
- npm
- PostgreSQL
- Git
- A modern web browser

### Step 1: Clone the Repository

```bash
git clone https://github.com/ponnagandlasivachaturya-spec/FitPath.git
cd FitPath
```

### Step 2: Configure PostgreSQL

Create a PostgreSQL database named:

```text
fitpath
```

This can be created using pgAdmin or the PostgreSQL command-line tools.

### Step 3: Configure the Backend

Navigate to the backend directory:

```bash
cd backend
npm install
```

Copy `.env.example` to `.env` and configure the required environment variables.

Example configuration:

```env
DATABASE_URL=postgresql://USERNAME:PASSWORD@localhost:5432/fitpath
JWT_SECRET=YOUR_LONG_RANDOM_SECRET
CLIENT_URL=http://localhost:5173
```

Replace the placeholder values with your own local database credentials and authentication secret.

Create the database tables:

```bash
npm run migrate
```

Optionally create the local demonstration account:

```bash
npm run seed
```

Start the backend:

```bash
npm run dev
```

The backend runs at:

```text
http://localhost:4000
```

### Step 4: Configure the Frontend

Open a second terminal from the project root:

```bash
cd frontend
npm install
npm run dev
```

The frontend runs at:

```text
http://localhost:5173
```

### Step 5: Access FitPath

Open the frontend URL in a web browser.

Users can create a new account or use the local demonstration account after running the seed command.

### Local Demo Credentials

| Field | Value |
|---|---|
| Email | demo@fitpath.app |
| Password | demo1234 |

These credentials are intended for the seeded local development environment. For the deployed application, register a new account unless a cloud demonstration account has been configured.

## 15. Testing and Quality Assurance

FitPath includes automated testing, code quality checks, and browser-based testing.

| Testing Category | Tool | Coverage |
|---|---|---|
| Backend API Testing | Node.js Test Runner | 21 API tests |
| Frontend Testing | Vitest | 25 unit and component tests |
| End-to-End Testing | Playwright | Browser workflows and mobile layouts |
| Static Code Analysis | ESLint | Frontend and backend code checks |
| Continuous Integration | GitHub Actions | Automated lint, tests, and build checks |
| Manual Testing | Desktop and mobile browsers | Deployed application workflows |

### Backend Testing

```bash
cd backend
npm run lint
npm test
```

Backend API tests require a configured test database with the necessary tables.

### Frontend Testing

```bash
cd frontend
npm run lint
npm test
```

### End-to-End Testing

With the application and backend running:

```bash
cd frontend
npm run e2e
```

### Continuous Integration

GitHub Actions is configured to automate code quality checks, testing, and build verification through the workflow located at:

```text
.github/workflows/ci.yml
```

Detailed testing information is available in:

[TEST_REPORT.md](docs/TEST_REPORT.md)

## 16. Deployment Verification

The following workflows were manually verified in the deployed environment.

| Verification Activity | Result |
|---|---|
| Frontend cloud deployment | Successful |
| Backend cloud deployment | Successful |
| PostgreSQL cloud database configuration | Successful |
| Frontend and backend integration | Successful |
| New user registration | Verified |
| User login | Verified |
| Dashboard accessibility | Verified |
| Workout data entry | Verified |
| Data persistence after logout and login | Verified |
| Mobile browser accessibility | Verified |
| Mobile data storage | Verified |

The application successfully stores user records in the cloud database and retrieves them after subsequent authentication.

## 17. Agile Project Management

FitPath was developed using an iterative Agile methodology organized into four development sprints.

| Sprint | Focus | Deliverables |
|---|---|---|
| Sprint 1 | Requirements and Design | Project scope, MVP, requirements, UI/UX design, clickable prototype, and initial React frontend |
| Sprint 2 | Backend Development | PostgreSQL database design, Express REST API, registration, and authentication |
| Sprint 3 | System Integration | Frontend-backend integration, real-time data entry, fitness tracking, and persistent storage |
| Sprint 4 | Testing and Deployment | Automated testing configuration, responsive layout checks, cloud deployment, and final technical documentation |

Trello was used to organize project activities and sprint tasks. GitHub was used for source code management and development history.

## 18. Version Control and Development Workflow

The project uses Git and GitHub to maintain source code, track development activities, and preserve implementation history.

The repository includes:

- Frontend application source code.
- Backend REST API source code.
- Database implementation and migration scripts.
- Automated testing files.
- Continuous integration configuration.
- Deployment configuration.
- Technical documentation.
- Git commit history.

Repository:

https://github.com/ponnagandlasivachaturya-spec/FitPath

## 19. Deployment Instructions

FitPath uses a Render Blueprint defined in:

```text
render.yaml
```

The deployment configuration provisions:

1. A PostgreSQL database.
2. A Node.js and Express backend service.
3. A React static frontend site.

The backend uses environment variables for database connectivity, JWT authentication, and the allowed frontend origin.

The frontend uses `VITE_API_URL` to communicate with the deployed backend.

For complete deployment instructions, refer to:

[DEPLOYMENT.md](docs/DEPLOYMENT.md)

## 20. Project Demonstration

The application can be demonstrated directly using the live deployment URL:

https://fitpath-web.onrender.com

### Suggested Demonstration Workflow

1. Open the deployed application.
2. Register a new user or log in to an existing account.
3. Explore the dashboard.
4. Update the user profile and fitness goals.
5. Record a workout.
6. Add a meal and review nutrition information.
7. Record water intake.
8. Record sleep duration.
9. Review dashboard progress and activity charts.
10. Log out and log back in to demonstrate data persistence.
11. Access the application using a mobile browser.

## 21. Known Limitations

- The free hosting environment may experience initial startup delays.
- Free database hosting is subject to provider retention and expiration policies.
- Password reset and email verification are not currently implemented.
- Personalized fitness recommendations are not currently implemented.
- Reminders and notifications are not currently implemented.
- Login rate limiting is not currently implemented.
- Authentication tokens expire after seven days without a refresh-token mechanism.

## 22. Future Enhancements

Potential future improvements include:

- Personalized fitness and nutrition recommendations.
- AI-assisted wellness insights.
- Fitness reminders and push notifications.
- Password recovery and email verification.
- Integration with wearable fitness devices.
- Advanced analytics and historical progress reports.
- Improved authentication and account security.
- Enhanced scalability and production monitoring.
- Native mobile application development.

## 23. Project Outcome

FitPath demonstrates the practical application of full-stack software development, relational database design, REST API integration, user authentication, software testing, Agile project management, version control, and cloud deployment.

The project successfully delivers a functional fitness and wellness tracking application accessible through desktop and mobile browsers.

The deployed platform supports user registration, authentication, personalized fitness tracking, dashboard visualization, and persistent cloud-based data storage.

## 24. Development Team

### Team 8 — Clark University

- Siva Chaturya Ponnagandla
- Shreeja Gudiseva

**Course:** MSCS 3999 — Capstone Project

**Faculty Supervisor:** Professor Sufyan Almajali

**Program:** Master of Science in Computer Science

**Semester:** Fall 2026

---

Developed as an academic capstone project at Clark University.

**FitPath — Track Your Fitness. Monitor Your Progress. Build Better Habits.**
