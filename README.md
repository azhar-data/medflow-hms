<div align="center">

# 🏥 MedFlow HMS — Enterprise Hospital Management & Patient Portal SaaS

**A full-stack, multi-role Hospital Management System (HMS) featuring Appointment Booking, ICU & Ward Bed Control, Pharmacy & Diagnostic Lab Operations, Clinical EMR, Billing & Invoicing, Command Analytics, and an AI Hospital Assistant.**

[![Next.js](https://img.shields.io/badge/Next.js-15.1-000000?style=for-the-badge&logo=next.js&logoColor=white)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4-06B6D4?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-10B981?style=for-the-badge)](LICENSE)

</div>

---

## 📋 Overview

**MedFlow HMS** is designed as an end-to-end digital operating system for modern multi-specialty hospitals and clinics. Built with **Next.js 15 App Router**, **TypeScript**, and **Tailwind CSS**, it delivers a clean Medical Royal Blue clinical interface with instant role switching across **Patient**, **Doctor**, and **Hospital Admin** workflows.

---

## ✨ Core Modules & Capabilities

| Module | Key Capabilities |
| :--- | :--- |
| **🤖 MedFlow AI Assistant** | Live hospital-aware chatbot (`/api/chat`) for symptom-to-specialist triage, ICU/ward bed checks, low-stock pharmacy alerts, billing summaries, and 1-click navigation. |
| **🩺 Patient Portal & Specialists** | Search 8+ specialists across Cardiology, Neurology, Pediatrics, OB/GYN, Orthopedics, Dermatology, Internal Medicine, and Emergency; book slots with payment method selection; print formatted Rx. |
| **📅 Doctor Schedule & Queue** | Live appointment queue KPIs, filter by doctor or status (`Scheduled`, `Completed`, `Cancelled`), search patients, and issue digital prescriptions. |
| **📁 Patients & Clinical EMR** | Centralized inpatient/outpatient directory with blood group indexing, allergy alerts, unified EMR clinical history modal, and **CSV Export**. |
| **🛏️ Wards, ICU & Bed Control** | Visual bed grid across ICU, Emergency Trauma Bay, Maternity Suite, Pediatrics, Orthopedics, and General Medical wards with **Admit**, **Discharge**, and **Maintenance** workflows. |
| **💊 Pharmacy & Diagnostic Lab** | Track medicine stock with automated low-stock alerts, `+50 Restock` / `-5 Dispense`, and manage Pathology/Radiology lab orders (`Pending` → `In Progress` → `Ready`). |
| **💳 Billing & Invoices** | Auto-generated invoices for OPD consultations, Ward/ICU admissions, and Lab orders; `Mark Paid` workflow; printable receipt modal; and **CSV Export**. |
| **📊 Hospital Command Analytics** | Real-time OPD revenue, completion rate, specialist workload & revenue bars, and dynamic specialist onboarding/removal. |
| **⚙️ Hospital Settings & Branding** | Customize hospital name, tagline, contact details, and hours with a **Live Letterhead Preview** and one-click demo data reset. |

---

## 🏗️ Project Architecture

```text
medflow-hms/
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── appointments/route.ts   # REST API for appointment queries & creation
│   │   │   ├── chat/route.ts           # Hospital AI Assistant triage & ops endpoint
│   │   │   └── health/route.ts         # Service health check endpoint
│   │   ├── globals.css                 # Tailwind directives & print stylesheet rules
│   │   ├── layout.tsx                  # Root layout with Plus Jakarta Sans typography
│   │   └── page.tsx                    # Multi-module hospital state & layout shell
│   ├── components/
│   │   ├── AdminPortal.tsx             # Command analytics & specialist management
│   │   ├── BillingPortal.tsx           # Invoices, receipt preview & CSV export
│   │   ├── DoctorPortal.tsx            # Doctor queue & digital Rx writer
│   │   ├── HospitalChatbot.tsx         # Floating MedFlow AI assistant widget
│   │   ├── Navbar.tsx                  # Top header, role switcher & live alert center
│   │   ├── PatientPortal.tsx           # Specialist discovery, booking & printable Rx
│   │   ├── PatientsEMR.tsx             # Patient directory, EMR modal & CSV export
│   │   ├── PharmacyLabPortal.tsx       # Medicine inventory & lab diagnostics
│   │   ├── SettingsPortal.tsx          # Branding editor, letterhead preview & reset
│   │   ├── Sidebar.tsx                 # Responsive clinical navigation sidebar
│   │   └── WardsBedsPortal.tsx         # ICU, ER & ward bed occupancy management
│   └── lib/
│       ├── mock-data.ts                # Multi-department hospital seed dataset
│       └── types.ts                    # Shared TypeScript interfaces
├── package.json
├── tailwind.config.ts
├── tsconfig.json
└── LICENSE
```

---

## 🔌 API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Returns service health status and timestamp |
| `GET` | `/api/appointments` | Lists initial appointment records |
| `POST` | `/api/appointments` | Validates and creates a new appointment payload |
| `POST` | `/api/chat` | Processes symptom triage and live hospital operations queries |

---

## 🚀 Getting Started

### Prerequisites
- **Node.js 18+** (LTS recommended)
- **npm** or **pnpm**

### Installation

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

---

## 📦 Production Build

```bash
# Build optimized production bundle
npm run build

# Start production server
npm start
```

### Deploy on Vercel
Push this repository to GitHub and import it into [Vercel](https://vercel.com/) — zero extra configuration required.

---

## 📄 License

Distributed under the **MIT License**. See [`LICENSE`](LICENSE) for details.
