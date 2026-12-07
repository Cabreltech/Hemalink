<div align="center">

# Hemalink

**Real-Time Blood Logistics, Hospital Inventory & Emergency Delivery Platform**

[![Next.js](https://img.shields.io/badge/Next.js-14-000000?style=flat-square&logo=nextdotjs&logoColor=white)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.5-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Prisma](https://img.shields.io/badge/Prisma-6-2D3748?style=flat-square&logo=prisma&logoColor=white)](https://www.prisma.io/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL%20%2B%20PostGIS-Geospatial-4169E1?style=flat-square&logo=postgresql&logoColor=white)](https://postgis.net/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-3.4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![License](https://img.shields.io/badge/License-Proprietary%20(All%20Rights%20Reserved)-B91C1C?style=flat-square)](./LICENSE)

</div>

---

## Overview

**Hemalink** is a full-stack emergency blood supply and medical courier platform designed to connect **hospitals**, **verified blood donors**, **dispatch riders**, and **operations administrators** in real time.

It streamlines critical blood requests from initial creation and geospatial matching through cold-chain pickup, live GPS tracking, barcode/unit inventory scanning, hospital verification, and billing.

---

## Core Capabilities

### Role-Based Dashboards
- **Hospital Portal (`/dashboard/hospital`)**
  - Create and track urgent blood requests with blood-type and urgency levels
  - Live blood-bank inventory management with shelf-life tracking (`42`-day default) and unit scanning (`/dashboard/hospital/inventory/scan`)
  - Real-time delivery map, emergency alerts, request history, and subscription billing
- **Donor Portal (`/dashboard/donor`)**
  - Manage availability status, location, donation history, and verification profile
- **Rider / Distributor Portal (`/dashboard/rider`)**
  - Shift management (`/api/rider/shift`), live GPS telemetry (`/api/rider/location`), active delivery routes, and pickup/dropoff confirmation (`/api/requests/[id]/pickup`, `/dropoff`)
- **Operations Admin Console (`/admin`)**
  - Document-backed KYC & hospital/donor verification queue (`pending`, `approved`, `rejected`)
  - Rider & staff onboarding, live operational fleet map (`/admin/map`), revenue dashboard (`/admin/revenue`), and geospatial match testing (`/admin/test-match`)

### Platform Infrastructure
- **Geospatial Dispatch**: PostgreSQL + **PostGIS** spatial indexing paired with **Leaflet** and **Mapbox GL** (`react-map-gl`) for live fleet and hospital mapping
- **Authentication & Verification**: NextAuth v5 + Prisma Adapter, hashed credentials (`bcryptjs`), email verification via **Resend**, document uploads via **UploadThing**, and role-gated middleware
- **Billing & Payments**: Per-ride execution fee charging (`/api/payments/charge-ride`) and recurring hospital subscriptions with invoice tracking (`/api/payments/subscribe`)

---

## Tech Stack

| Layer | Technologies |
|---|---|
| **Framework** | Next.js 14 (App Router), React 18, TypeScript 5 |
| **Styling & Motion** | Tailwind CSS, Framer Motion, Lucide Icons |
| **Database & ORM** | PostgreSQL, PostGIS, Prisma 6 |
| **Auth & Validation** | NextAuth v5 (beta), `@auth/prisma-adapter`, `bcryptjs`, Zod |
| **Maps & Geo** | Leaflet, Mapbox GL, `react-map-gl` |
| **Email & Storage** | Resend (transactional email), UploadThing (verification documents) |

---

## Project Structure

```text
Hemalink/
├── app/
│   ├── admin/                  # Operations admin console (approvals, map, riders, revenue)
│   ├── api/                    # REST API routes (auth, requests, inventory, map, payments, rider)
│   ├── dashboard/              # Role dashboards (hospital, donor, rider, staff, billing)
│   ├── login/ & signup/        # Role-aware authentication & onboarding flows
│   ├── verify-email/           # Email verification, pending & rejected gates
│   └── components/             # Landing page & shared interactive map/upload UI
├── components/                 # Modular admin, dashboard, inventory & map components
├── lib/                        # Prisma client, auth helpers, geo & domain utilities
├── prisma/                     # schema.prisma, seed.ts, enable-postgis.ts
├── middleware.ts               # Role & verification route protection
└── .env.example                # Environment variable template
```

---

## Data Model Highlights

Defined in `prisma/schema.prisma`:
- **Identity & Access**: `User`, `Hospital`, `Donor`, `Rider`, `Staff`, `Document`, `VerificationToken`
- **Logistics & Fleet**: `BloodRequest`, `Bike`, `RiderShift`, `RiderLocation`
- **Inventory**: `BloodUnit`, `BloodInventoryScan`
- **Billing**: `Transaction`, `Subscription`, `SubscriptionInvoice`

---

## Local Development Setup

### Prerequisites
- **Node.js** `18+` (LTS recommended)
- **PostgreSQL** `15+` with the **PostGIS** extension (e.g. Neon, Supabase, or local Postgres)

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment Variables
Copy `.env.example` to `.env` and fill in your credentials:
```bash
cp .env.example .env
```

| Variable | Description |
|---|---|
| `DATABASE_URL` | PostgreSQL connection string (PostGIS enabled) |
| `AUTH_SECRET` | Secret key used by NextAuth v5 |
| `NEXTAUTH_URL` | Application base URL (e.g. `http://localhost:3000`) |
| `NEXT_PUBLIC_DEV_BYPASS_AUTH` | Set `false` in production (`true` allows local pitch/demo bypass) |
| `NEXT_PUBLIC_BASE_EXECUTION_FEE` | Base delivery execution fee |
| `BLOOD_BAG_SHELF_LIFE_DAYS` | Default blood unit shelf life in days (`42`) |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` | Initial administrator account created by `db:seed` |
| `UPLOADTHING_TOKEN` | UploadThing API token for verification documents |
| `RESEND_API_KEY` / `EMAIL_FROM` | Resend API key and sender identity for emails |

### 3. Initialize Database & PostGIS
```bash
npm run db:postgis
npx prisma db push
npm run db:seed
```

### 4. Start the Development Server
```bash
npm run dev
```
Open `http://localhost:3000` in your browser.

---

## Available Scripts

| Script | Purpose |
|---|---|
| `npm run dev` | Start Next.js development server |
| `npm run build` | Build production bundle |
| `npm run start` | Start production server |
| `npm run db:postgis` | Enable PostGIS extension on the configured database |
| `npm run db:seed` | Seed initial admin account and baseline data |

---

## Security

Please review [SECURITY.md](./SECURITY.md) for how to report vulnerabilities responsibly. Never commit `.env` files, API tokens, or real patient/donor data.

---

## License

**Proprietary — All Rights Reserved.**  
Copyright © 2026 Cabrel Ekango ([Cabreltech](https://github.com/Cabreltech)).  
See [LICENSE](./LICENSE) for full terms. Viewing this repository is permitted for evaluation and portfolio review only; copying, modification, redistribution, or commercial use requires prior written permission.
