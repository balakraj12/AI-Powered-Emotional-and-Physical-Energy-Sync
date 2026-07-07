# Somatic Energy Sync — Cognitive Wellness & Biometric Optimization Platform

Somatic Energy Sync is an enterprise-grade web application designed to help modern developers, professionals, and teams optimize their productivity cycles by mapping cognitive mood fluctuations, focus indices, and physical stamina thresholds directly against daily tasks.

By integrating localized client-side biometric land-marking with custom kinetic sprint timers and an adaptive feedback recommendation system, this application acts as a personal co-pilot for high-performance cognitive state management.

---

## 🚀 Key Architectural Pillars

- **High-Performance Client Engine**: Built with **React 19**, **Vite**, **Tailwind CSS v4**, and **Motion** for highly responsive, low-latency rendering and fluid state-driven transitions.
- **Robust Full-Stack Foundation**: Backed by a clean **Express.js** backend utilizing TypeScript, **Zod** schema validations, secure JWT (Access & Refresh) sessions, and scalable **Mongoose (MongoDB)** schemas.
- **On-Device Biometric landmark Tracking**: Uses browser-native APIs and lightweight client-side mathematical algorithms (incorporating Eye Aspect Ratio (EAR), Mouth Aspect Ratio (MAR), and Head Pose vectors) to compute real-time fatigue indexes and focus quotients completely offline—respecting user privacy.
- **Decoupled Service-Layer Architecture**: Structured following clean SOLID design principles with explicit separation of concerns:
  - **Controllers**: Coordinate API requests, responses, and HTTP routing.
  - **Services**: Contain modular business and processing logic (e.g., authentication, task optimization algorithms).
  - **Models**: Enforce robust MongoDB database schemas.
  - **Hooks & Contexts**: Encapsulate clean global React states and event listeners.

---

## 🛠️ Technology Stack

- **Frontend**: React 19, TypeScript 5.8, Tailwind CSS v4, Motion, Lucide Icons, Recharts, Chart.js
- **Backend**: Node.js, Express, TypeScript, tsx, esbuild (for high-speed production bundling)
- **Database**: MongoDB (Mongoose) with stateful in-memory local fallback for developer flexibility
- **Security**: JWT Access/Refresh tokens, bcryptjs, Express Rate Limiter, Helmet headers, CORS controls

---

## 📁 Repository Structure

```text
├── server/                 # Decoupled backend architecture
│   ├── config/             # DB Connection & Environment initialization
│   ├── controllers/        # Request/Response routing orchestration
│   ├── models/             # Database Schemas and validators
│   ├── services/           # Decoupled core business services
│   ├── routes/             # Express API router definitions
│   └── middleware/         # Security, rate-limiting, and error-handling middlewares
├── src/                    # High-fidelity React application
│   ├── components/         # Modular, highly reusable presentation components
│   │   ├── dashboard/      # Custom widgets, graphs, and biometric modules
│   │   └── ui/             # Baseline design system primitives
│   ├── contexts/           # Global React Context providers (Auth, Somatic, Notifications)
│   ├── hooks/              # Reusable state-machine hooks (useWebcamAI, useNotifications)
│   ├── lib/                # Shared utilities and algorithmic helper libraries
│   ├── types.ts            # Centralized TypeScript declarations and interfaces
│   └── main.tsx            # Application entrance point
├── server.ts               # Primary multi-mode server entry point
├── vite.config.ts          # Optimized Vite bundler configuration
└── package.json            # Scripts, dependency management, and build specifications
```

---

## ⚙️ Environment Configuration

Create a `.env` file at the project root matching the schema in `.env.example`:

```env
# Server Configuration
PORT=3000
APP_URL="http://localhost:3000"

# Database Connection
# Fallback to local in-memory mock storage if MONGODB_URI is empty.
MONGODB_URI="mongodb+srv://<username>:<password>@cluster0.mongodb.net/somatic_energy"

# Security & Sessions
JWT_ACCESS_SECRET="access_secret_super_secure_key_12345!"
JWT_REFRESH_SECRET="refresh_secret_super_secure_key_67890!"
```

---

## 🧑‍💻 Setup & Execution

### 1. Install Dependencies
```bash
npm install
```

### 2. Run the Development Server
This boots the server using `tsx`, integrating hot-loading backend servers with the frontend Vite middleware on port `3000`:
```bash
npm run dev
```

### 3. Build for Production
Compiles the client bundle via Vite and compiles the custom backend server into a single, optimized `dist/server.cjs` file via `esbuild`:
```bash
npm run build
```

### 4. Run Production Build
Launches the high-performance compiled server:
```bash
npm run start
```

---

## 🧠 Software Engineering Best Practices Observed

1. **DRY & KISS Principles**: All visual state changes and notification managers are structured under single-responsibility hooks to prevent state-flicker or redundant renders.
2. **Robust Fallbacks**: The auth and somatic database controllers automatically detect MongoDB connections; if absent, they dynamically spin up thread-safe stateful in-memory registers so the platform remains fully functional out of the box.
3. **Data Security**: Secure cookies and headers are deployed via `helmet`, with user passwords securely hashed using `bcrypt` (10 salt-rounds) and rate-limiting active on auth endpoints to prevent brute-force attacks.
4. **Clean Import Organization**: Standardized, clean sorting of global imports, hook groupings, and relative project nodes across all files.
