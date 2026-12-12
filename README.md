# MedFlow HMS — Hospital Management System

**MedFlow HMS** is a production-ready, multi-role Hospital Management System and Patient Portal built with **Next.js 15**, **React 19**, **TypeScript**, and **Tailwind CSS**. It unifies outpatient booking, clinical scheduling, inpatient ward and ICU bed control, pharmacy inventory, diagnostic lab orders, billing, and hospital analytics in a single clinical interface.

---

## Key Features

- **Branded Role-Based Sign-In:** Clean, centered login screen supporting **Administrator**, **Physician**, and **Patient** portals with quick role switching and sign-out from the user menu.
- **Hospital Dashboard & Analytics:** Real-time KPIs derived from project data (total billing, appointment completion rate, ward bed occupancy, active specialists), billing breakdown & workload charts, recent activity feed, and specialist roster management.
- **Specialists & Patient Portal:** Searchable directory across 8 medical departments, validated appointment booking modal with payment method selection, sortable appointments table, and printable digital prescriptions.
- **Doctor Schedule & Queue:** Live queue summary metrics, filterable and sortable appointment table, visit completion/cancellation actions, and validated digital prescription writer.
- **Patients & Clinical EMR:** Searchable, sortable, and paginated patient directory with blood group filters, allergy indicators, unified EMR history modal, and CSV export.
- **Wards & Bed Control:** Visual bed grid covering ICU, Emergency Trauma Bay, Maternity Suite, Pediatrics, Orthopedics, and General Medical wards with patient admission, discharge, and maintenance toggles.
- **Pharmacy & Diagnostic Lab:** Stock level monitoring with low-stock alerts, quick restock/dispense actions, diagnostic lab order workflow (`Pending` -> `In Progress` -> `Ready`), and validated creation modals.
- **Billing & Invoices:** Category and status filters, sortable invoice ledger, one-click `Mark Paid`, printable receipt modal, and CSV export.
- **Hospital Settings & MedFlow Assistant:** Validated hospital profile editor with live letterhead preview, confirmation modal for demo data reset, and a hospital-aware assistant backed by `/api/chat`.

---

## Tech Stack

- **Framework:** Next.js 15.1.0 (App Router)
- **UI Library:** React 19 & Tailwind CSS 3.4
- **Language:** TypeScript 5
- **Typography:** Inter (`next/font/google`)
- **Icons:** Lucide React
- **API Routes:** `/api/health`, `/api/appointments`, `/api/chat`

---

## Folder Structure

```text
medflow-hms/
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── appointments/route.ts
│   │   │   ├── chat/route.ts
│   │   │   └── health/route.ts
│   │   ├── globals.css
│   │   ├── layout.tsx
│   │   └── page.tsx
│   ├── components/
│   │   ├── ui/
│   │   │   ├── Badge.tsx
│   │   │   ├── Button.tsx
│   │   │   ├── Card.tsx
│   │   │   ├── DataTable.tsx
│   │   │   ├── Input.tsx
│   │   │   └── Modal.tsx
│   │   ├── AdminPortal.tsx
│   │   ├── BillingPortal.tsx
│   │   ├── DoctorPortal.tsx
│   │   ├── HospitalChatbot.tsx
│   │   ├── LoginScreen.tsx
│   │   ├── Navbar.tsx
│   │   ├── PatientPortal.tsx
│   │   ├── PatientsEMR.tsx
│   │   ├── PharmacyLabPortal.tsx
│   │   ├── SettingsPortal.tsx
│   │   ├── Sidebar.tsx
│   │   └── WardsBedsPortal.tsx
│   └── lib/
│       ├── mock-data.ts
│       └── types.ts
├── package.json
├── tailwind.config.ts
├── tsconfig.json
└── LICENSE
```

---

## Setup & Installation

### Prerequisites
- **Node.js 18+** (LTS recommended)
- **npm**

### Local Development

```bash
# 1. Clone the repository
git clone https://github.com/your-username/medflow-hms.git
cd medflow-hms

# 2. Install dependencies
npm install

# 3. Start the development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Production Build

```bash
npm run build
npm start
```

---

## Screenshots

> Add your captured screenshots under `docs/screenshots/` to display them here.

| Screen | Preview |
| :--- | :--- |
| **Login Screen** | `![Login Screen](docs/screenshots/login.png)` |
| **Hospital Dashboard** | `![Hospital Dashboard](docs/screenshots/dashboard.png)` |
| **Specialists & Booking** | `![Patient Portal](docs/screenshots/patient-portal.png)` |
| **Wards & Bed Control** | `![Wards and Beds](docs/screenshots/wards-beds.png)` |
| **Pharmacy & Lab** | `![Pharmacy and Lab](docs/screenshots/pharmacy-lab.png)` |
| **Billing & Invoices** | `![Billing and Invoices](docs/screenshots/billing.png)` |

---

## License

This project is licensed under the [MIT License](LICENSE).
