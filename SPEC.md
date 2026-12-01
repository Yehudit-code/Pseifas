# Product & Technical Specification: "פסיפס" (Pseifas)
**Private Matchmaking & Candidate CRM Web Application**

## 1. Project Overview & Core Principles
"פסיפס" (Pseifas) is a closed, private web application designed for independent matchmakers (שדכנים/ות) to manage their candidate pool, matchmaking proposals, and follow-up tasks.
- **Language & Direction:** 100% Hebrew (`lang="he"`, `dir="rtl"`). Every layout, icon, padding/margin (`ms-*`, `me-*`, `ps-*`, `pe-*`), modal, and drag-and-drop interaction must natively support RTL.
- **Absolute Privacy (Multi-Tenancy):** Strict tenant isolation enforced at the database level via Supabase Row Level Security (RLS). Users can ONLY view, create, update, or delete their own records (`auth.uid() = user_id`). Zero cross-user data sharing.
- **Closed System:** No public pages except `/login` and `/register`. Unauthenticated requests to any protected route must redirect immediately to `/login` via Next.js Middleware.
- **Auth Method:** Email & Password ONLY (with email verification flow). No OAuth/Social logins.
- **Responsive Design:** Seamless experience on both Desktop and Mobile devices.

---

## 2. Tech Stack & Architecture
- **Framework:** Next.js (App Router) with TypeScript (`strict: true`).
- **Styling & UI:** Tailwind CSS + `shadcn/ui` + `lucide-react` icons + `sonner` (for RTL toast notifications).
- **Drag & Drop:** `@dnd-kit/core`, `@dnd-kit/sortable`, `@dnd-kit/utilities`.
- **Backend, Auth & DB:** Supabase (`@supabase/ssr` for Server Components, Server Actions, and Middleware).
- **Architecture Pattern:** Feature-based modular architecture so new features (image uploads, reminders, export, web push) can be added cleanly without refactoring core logic.

### Directory Structure
```text
src/
├── app/
│   ├── (auth)/
│   │   ├── login/page.tsx
│   │   └── register/page.tsx
│   ├── (protected)/
│   │   ├── layout.tsx              # Auth guard + responsive RTL Navbar
│   │   ├── dashboard/page.tsx      # Kanban board (5 columns)
│   │   ├── candidates/page.tsx     # Candidates pool (list/grid + create/delete)
│   │   └── proposals/[id]/page.tsx # Proposal details + tasks checklist
│   └── auth/callback/route.ts      # Supabase email verification callback
├── features/
│   ├── auth/                       # Login/Register forms & Server Actions
│   ├── candidates/                 # Candidate card, add dialog, delete confirm, actions
│   ├── proposals/                  # Kanban board, column, card, create modal, actions
│   └── tasks/                      # Task list, add form, toggle/delete actions
├── lib/
│   ├── supabase/
│   │   ├── client.ts               # Browser Supabase client
│   │   ├── server.ts               # Server Supabase client
│   │   └── middleware.ts           # Session refresh & route protection
│   └── utils.ts                    # Age calculation helper, RTL helpers
└── types/
    └── database.types.ts           # Generated Supabase types