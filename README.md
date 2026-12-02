# HustleHub+

**A South African freelance marketplace and financial management platform.**

HustleHub+ is a full-stack web application designed to connect clients with freelancers while helping independent service providers manage bookings, track their income and understand their estimated tax position.

The platform combines a freelance marketplace with financial tools tailored to South African side-hustlers, including tutors, photographers, caterers, braiders and other independent service providers.

![HustleHub+ MERN architecture](https://github.com/user-attachments/assets/82acb7c8-5961-45e8-8043-4f5e40eff22b)

---

## Table of Contents

- [Project Overview](#project-overview)
- [Demonstration](#demonstration)
- [Features](#features)
- [Technology Stack](#technology-stack)
- [System Architecture](#system-architecture)
- [Security](#security)
- [Testing and Quality Assurance](#testing-and-quality-assurance)
- [Continuous Integration](#continuous-integration)
- [Docker Deployment](#docker-deployment)
- [Monitoring and Logging](#monitoring-and-logging)
- [Screenshots](#screenshots)
- [Repository Structure](#repository-structure)
- [Future Improvements](#future-improvements)
- [Disclaimer](#disclaimer)

---

## Project Overview

HustleHub+ addresses two connected challenges faced by independent service providers:

1. Finding clients and managing freelance bookings.
2. Keeping track of earnings and understanding their financial position.

The application provides separate experiences for clients and freelancers.

**Clients** can discover services, manage bookings and access relevant transaction information.

**Freelancers** can create and manage service listings, handle booking requests and monitor income through a financial dashboard.

The platform also includes a ledger integrity verification mechanism designed to detect changes to recorded financial transactions.

## Demonstration



[![Watch the HustleHub+ application demonstration](https://img.youtube.com/vi/ZemtPdwdmOo/hqdefault.jpg)](https://youtu.be/ZemtPdwdmOo)

[Watch the full HustleHub+ application demonstration on YouTube](https://youtu.be/ZemtPdwdmOo)

Additional project demonstrations:

- [Section 1 demonstration](https://youtu.be/Z9uw3atw5m4)
- [Section 2 demonstration](https://youtu.be/uHXLryhJH2o)
- [Additional demonstration](https://youtu.be/DS9aGrrRaKI)

---

## Features

### 1. Freelance marketplace

- User registration and authentication.
- Separate Client and Freelancer roles.
- Public service listing discovery.
- Freelancer listing creation and management.
- Listing ownership controls.
- Listing and booking validation.

### 2. Booking management

- Clients can create and manage bookings.
- Freelancers can manage incoming booking requests.
- Booking status transitions are handled by the backend.
- Completed bookings generate associated transaction records.

### 3. Financial dashboard

- Income tracking based on recorded transactions.
- Weekly and monthly income summaries.
- Tax-year income information.
- Visual income and tax breakdowns.
- South African tax estimates using configured tax brackets and rebates.

### 4. Financial ledger integrity

HustleHub+ includes a hash-chain verification mechanism for its transaction ledger.

The verification process checks transaction integrity and reports whether the recorded chain is valid. It can also identify the sequence at which a broken chain is detected.

![HustleHub+ ledger integrity verification](docs/screenshots/ledger-verification.png)

### 5. Application interface

The React frontend provides dedicated pages for authentication, service discovery, listings, bookings, payments and income management.

---

## Technology Stack

| Area | Technologies |
|---|---|
| Frontend | React, JavaScript, Vite |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Authentication | JSON Web Tokens (JWT), bcrypt |
| API security | Helmet, express-validator, express-mongo-sanitize, express-rate-limit |
| Automated testing | Vitest, Newman |
| Code quality | ESLint |
| Security scanning | Semgrep |
| Containerisation | Docker, Docker Compose |
| Web server / reverse proxy | Nginx |
| Logging and monitoring | Winston, Better Stack |
| CI/CD | GitHub Actions |

---

## System Architecture

HustleHub+ follows a MERN-based architecture with a React client, an Express REST API and MongoDB for persistent application data.

The main request flow is:

1. The React frontend communicates with the backend API.
2. Express routes requests to the appropriate controllers and middleware.
3. Authentication and role-based authorization protect restricted operations.
4. Mongoose handles database interactions with MongoDB.
5. The backend records booking and transaction information.
6. The income dashboard retrieves financial information through protected API endpoints.

For containerised deployment, Nginx serves the frontend and acts as a reverse proxy for API requests. The frontend and backend communicate over a private Docker network.

---

## Security

Security controls are implemented across the backend, API and deployment configuration.

| Control | Implementation |
|---|---|
| Authentication | JWT-based authentication |
| Password protection | bcrypt password hashing |
| Authorization | Role-based access control |
| Resource ownership | Ownership checks for protected resources |
| Login protection | Authentication rate limiting and failed-login lockout |
| Token revocation | Token version validation |
| Input validation | express-validator |
| NoSQL injection protection | express-mongo-sanitize |
| HTTP security headers | Helmet |
| Cross-origin access | Configured CORS allowlist |
| Request logging | Sensitive authentication information excluded |
| Container security | Non-root backend container user |
| Internal API communication | HTTPS between Nginx and the backend |

Environment files, private keys, certificates and other sensitive configuration files are excluded from version control.

---

## Testing and Quality Assurance

The project includes automated backend and frontend testing, as well as API-level integration testing.

### Backend tests

Automated backend tests cover financial calculation functionality and related application logic.

### Frontend tests

Vitest is used to test frontend components and application behaviour.

The recorded test suite includes **34 passing frontend tests**.

### API testing with Newman

Newman executes the Postman API collection against the backend.

The recorded Part 3 test run contains:

- 37 API requests.
- 79 assertions.
- 0 reported failures.

![Successful Newman API test run](backend/test-results/newman-test-results.png)

### Code quality and security scanning

- ESLint checks frontend code quality.
- Semgrep performs static application security testing.
- The previously recorded Semgrep scan evaluated 68 JavaScript rules across 49 files and reported zero findings.

---

## Continuous Integration

GitHub Actions automates the project's quality checks whenever changes are pushed to the `main` branch or a pull request targets that branch.

The workflow uses Node.js 24 and MongoDB 7.

The pipeline includes:

1. Installing backend dependencies.
2. Running backend tests.
3. Installing frontend dependencies.
4. Running ESLint.
5. Running Vitest.
6. Building the React frontend.
7. Running Semgrep security scanning.
8. Uploading the security report as a workflow artifact.
9. Starting the backend and checking its health endpoint.
10. Running the Part 3 Postman collection using Newman.

**Successful workflow evidence**

![GitHub Actions successful workflow](docs/screenshots/github-actions-success-1.png)

![GitHub Actions test results and Semgrep security report](docs/screenshots/github-actions-success-2.png)

---

## Docker Deployment

HustleHub+ can be deployed using Docker Compose.

The deployment consists of:

- **Backend:** Node.js and Express API running in a production container.
- **Frontend:** React application built in a multi-stage Docker build and served by Nginx.
- **Reverse proxy:** Nginx forwards API requests to the backend over HTTPS.
- **Health checks:** The backend health endpoint is used to determine service readiness.
- **Networking:** The frontend and backend communicate over a shared Docker network.

### Prerequisites

- Docker Desktop with Docker Compose.
- Node.js 24 and npm, for preparing the backend environment and generating the deployment certificate.
- A MongoDB connection string.

### 1. Configure the backend environment

From the project root, create the backend environment file:

```powershell
Copy-Item backend/.env.example backend/.env
```

Edit `backend/.env` and provide your own MongoDB connection string and a strong JWT secret.

For example:

```env
PORT=3000
CONN_STRING=your-mongodb-connection-string
JWT_SECRET=your-long-random-secret
```

Do not commit this file or share its secret values.

### 2. Install backend dependencies

```powershell
cd backend
npm ci
```

### 3. Generate the Docker HTTPS certificate

```powershell
npm run generate:docker-cert
```

This generates the private key and certificate required for HTTPS communication between the Nginx frontend and backend containers.

### 4. Start the application

Return to the project root:

```powershell
cd ..
docker compose up -d --build
```

### 5. Access the application

| Service | Address |
|---|---|
| Frontend | http://localhost:8080 |
| API health check through Nginx | http://localhost:8080/api/health |

To inspect running containers:

```powershell
docker compose ps
```

To view application logs:

```powershell
docker compose logs -f
```

To stop the deployment:

```powershell
docker compose down
```

**Docker Compose deployment evidence**

![Docker Compose showing the backend healthy and frontend running](docs/screenshots/docker-compose-containers.png)

![HustleHub+ frontend running in the browser](docs/screenshots/frontend-running.png)

### Published Docker images

The project images have also been published to Docker Hub.

| Component | Docker Hub image |
|---|---|
| Backend | [hlulo/hustlehub-backend](https://hub.docker.com/r/hlulo/hustlehub-backend) |
| Frontend | [hlulo/hustlehub-frontend](https://hub.docker.com/r/hlulo/hustlehub-frontend) |

![HustleHub backend and frontend images published on Docker Hub](docs/screenshots/docker-hub-images.png)

---

## Monitoring and Logging

HustleHub+ integrates Better Stack for centralised application logging.

The backend uses Winston together with the Better Stack Logtail packages.

The logging implementation supports:

- INFO, WARN and ERROR log levels.
- Application event logging.
- HTTP request logging.
- Request methods and response status codes.
- Request duration.
- User and role context where available.
- Local combined and error log files.

The request logging middleware excludes health-check requests and avoids recording sensitive authentication information.

Better Stack configuration is supplied through environment variables rather than hard-coded credentials.

![HustleHub application logs displayed in Better Stack Live tail](docs/screenshots/betterstack-live-logs.png)

---

## Screenshots

### Income dashboard and tax estimates

![HustleHub+ income and tax summary](docs/screenshots/income-tax-visualization-1.png)

![HustleHub+ tax breakdown and monthly income visualisation](docs/screenshots/income-tax-visualization-2.png)

### Transaction ledger verification

![HustleHub+ ledger integrity verification](docs/screenshots/ledger-verification.png)

---

## Repository Structure

```text
HustleHub-Portfolio/
│
├── .github/
│   └── workflows/
│       └── ci.yml
│
├── backend/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── services/
│   ├── tests/
│   ├── utils/
│   ├── test-results/
│   ├── Dockerfile
│   ├── generateCert.js
│   ├── generateDockerCert.js
│   ├── package.json
│   └── HustleHub_Part3.postman_collection.json
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── api/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── routes/
│   │   ├── test/
│   │   ├── utils/
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── Dockerfile
│   ├── nginx.conf
│   └── package.json
│
├── docs/
│   └── screenshots/
│
├── HustleHub-Additional-API-Tests.postman_collection.json
├── compose.yaml
├── .gitignore
└── README.md
```

---

## Future Improvements

Potential future enhancements include:

- A dedicated administrative dashboard and moderation tools.
- Freelancer profile verification.
- Client reviews and ratings.
- Downloadable proof-of-income statements.
- Further financial reporting and export functionality.
- Additional marketplace and payment integrations.

These are planned improvements and should not be confused with the functionality currently implemented.

---

## Disclaimer

The tax calculations and financial summaries provided by HustleHub+ are estimates intended for informational purposes. They do not constitute professional tax, accounting or financial advice. Users should consult the relevant South African tax guidance or a qualified professional for their individual circumstances.

---

**HustleHub+ — Connecting side-hustlers with opportunities while making financial management easier.**

