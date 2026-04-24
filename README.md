# B-LOOP — EV Battery Circular Economy Platform

B-LOOP is a full-stack platform for managing the complete lifecycle of EV batteries in India — from manufacturing to second-life reuse and recycling. It provides digital passports, AI-powered health assessments, a dual marketplace, and EPR compliance reporting.

---

## Features

- **Battery Digital Passport** — Unique QR-linked identity for every battery with immutable lifecycle history
- **AI Health Engine** — Predictive analytics for remaining useful life, thermal risk, and second-life suitability
- **Dual Marketplace** — End-of-life battery listings and certified second-life energy asset trading
- **EPR Compliance Engine** — Automated CPCB-style reporting and tamper-proof recycling certificates
- **Immutable Ledger** — Database-backed blockchain simulation with cryptographic hashing
- **Multi-stakeholder Dashboards** — Separate views for OEMs, distributors, customers, recyclers, and admins

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| API | Node.js, Express, Sequelize ORM |
| Database | SQLite (dev) / PostgreSQL via Supabase (prod) |
| Web Portal | Express, Vanilla JS/HTML/CSS |
| Mobile | React Native (in progress) |
| Auth | JWT + bcrypt |
| Deployment | Supabase, Docker, PM2 |

---

## Project Structure

```
b-loop/
├── api/                  # Express REST API (port 3000)
│   ├── routes/           # Battery, marketplace, compliance, passport, QR, dashboard
│   ├── models/           # Sequelize models
│   ├── services/         # AI health engine, business logic
│   ├── utils/            # Logger, helpers
│   ├── scripts/          # DB init, migration, seeding
│   └── server.js         # Entry point
├── web-portal/           # Web frontend (port 3001)
├── mobile-app/           # React Native app (in progress)
├── smart-contracts/      # Hyperledger Fabric chaincode (legacy)
├── blockchain/           # Fabric network config (legacy)
├── supabase/             # Migrations, edge functions, config
├── docs/                 # Additional documentation
├── start-servers.ps1     # Windows startup script
└── DEPLOYMENT.md         # Production deployment guide
```

---

## Getting Started

### Prerequisites

- Node.js 18+
- npm 9+

### 1. Clone the repo

```bash
git clone https://github.com/your-username/b-loop.git
cd b-loop
```

### 2. Set up the API

```bash
cd api
npm install        # installs deps, initializes DB, and seeds demo data
cp .env.example .env   # configure your environment variables
npm start          # runs on http://localhost:3000
```

### 3. Set up the Web Portal

```bash
cd web-portal
npm install
npm start          # runs on http://localhost:3001
```

### 4. Windows quick start

```powershell
.\start-servers.ps1
```

---

## Environment Variables

Create `api/.env` based on the following:

```env
PORT=3000
NODE_ENV=development

# Database (SQLite for dev, PostgreSQL for prod)
DATABASE_URL=./database/bloop.db

# JWT
JWT_SECRET=your_secure_secret_here

# Supabase (production only)
SUPABASE_URL=
SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
```

---

## API Overview

Base URL: `http://localhost:3000/api`

| Endpoint | Description |
|----------|-------------|
| `GET /health` | Health check |
| `GET/POST /batteries` | Battery registry |
| `GET /passports/:id` | Digital passport by battery ID or short code |
| `GET /qr/:id` | QR code generation |
| `GET/POST /marketplace` | Marketplace listings |
| `GET /compliance` | EPR compliance reports |
| `GET /dashboard` | Aggregated stats |
| `GET /reports` | Analytics and exports |

---

## Demo Data

The API seeds 5 batteries across their full lifecycle on first run:

| Battery | Status | Owner |
|---------|--------|-------|
| BAT-2024-Q1-001 | Manufactured | Tata Power EV |
| BAT-2024-Q1-002 | With Distributor | Reliance Energy |
| BAT-2024-Q1-003 | With Customer | TCS Data Centers |
| BAT-2024-Q1-004 | Second Life | VoltX Solutions |
| BAT-2024-Q1-005 | Recycling | GreenCycle |

---

## Deployment

See [DEPLOYMENT.md](./DEPLOYMENT.md) for full instructions on deploying to Supabase (PostgreSQL + Edge Functions).

---

## License

MIT
