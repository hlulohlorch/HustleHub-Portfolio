# HustleHub+ Frontend

The React-based frontend for **HustleHub+**, a freelance marketplace and financial management application.

The frontend provides the user interface for account access, marketplace listings, bookings, payments and income tracking. It communicates with the HustleHub+ backend API.

## Technology Stack

- React 19
- React Router 7
- Vite 8
- Tailwind CSS 4
- Vitest
- React Testing Library
- ESLint

## Getting Started

### Requirements

- Node.js 24
- npm

### Installation

From the `frontend` directory, install the dependencies:

```bash
npm ci
```

### Development Server

Start the local development server:

```bash
npm run dev
```

Vite will display the local address where the frontend is available.

### Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start the development server |
| `npm run build` | Create the production build |
| `npm run preview` | Preview the production build |
| `npm run lint` | Run ESLint |
| `npm test` | Run the frontend tests |
| `npm run test:coverage` | Run tests with coverage reporting |

## Docker Deployment

The frontend can also be built and deployed through the repository's Docker Compose configuration.

From the repository root:

```bash
docker compose up -d --build
```

The frontend is served through Nginx at:

```text
http://localhost:8080
```

See the [main project README](../README.md) for the complete deployment instructions, architecture, security information, testing evidence and screenshots.

## Project Structure

```text
src/
├── api/          # Backend API communication
├── assets/       # Frontend assets
├── components/   # Reusable UI components
├── context/      # Application context
├── pages/        # Application pages
├── routes/       # Application routing
├── test/         # Test configuration
└── utils/        # Shared utilities
```

---

**HustleHub+** | Frontend
