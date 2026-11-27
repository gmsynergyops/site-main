# UI/UX Fix Plan: Synergy Admin Portal
**Project:** Synergy Super Speciality Hospital (synergy-new-v3)  
**Branch:** `ux/admin-fixes`  
**Author:** Senior Full-Stack Engineer  
**Status:** Awaiting User Approval  

---

## 1. Technical Baseline Confirmation

Pehle repo ka deep inspection karke technical stack aur patterns confirm kiye gaye:

- **Next.js Version:** `16.2.6` (React 19.2.4, App Router, Server Components + Client Boundaries).
- **Tailwind CSS Version:** `v4` (`@tailwindcss/postcss: ^4`, `@import "tailwindcss";` in `app/globals.css`). Note: Tailwind v4 mein `focus-visible:outline-hidden` use hota hai (v3 ka `outline-none` deprecate ho raha hai).
- **Shadcn/UI Installed Components:** `alert-dialog`, `skeleton`, `empty`, `pagination`, `table`, `dialog`, `sheet`, `badge`, `button`, `card`, `dropdown-menu`, `sidebar`, `tabs`, `sonner`. Sabhi basic primitives already `components/ui/` mein maujood hain. Naya npm package install karne ki zaroorat nahi hai.
- **Authentication & RBAC:** `jose` JWT cookie session (`lib/auth.ts`), API protection via `withAuth()` guard (`lib/api-guard.ts`), role permissions mapped in `lib/rbac.ts`.
- **Database & Models:** MongoDB Atlas via Mongoose (`lib/mongodb.ts`). Models: `Appointment.ts`, `CallbackRequest.ts`, `User.ts`, `Department.ts`, `MediaAsset.ts`, etc.
- **Toast System:** `sonner` via `components/ui/sonner.tsx` (`toast.success()`, `toast.error()`, `toast.info()`).

---

## 2. Findings Code Verification & Ground Truth Audit

| Finding ID | Title | Target File & Line | Verification Result | Backend/Schema Change Needed? |
|:---:|:---|:---|:---:|:---:|
| **UX-ADM-001** | Missing `loading.tsx` & `error.tsx` | `app/admin/(dashboard)/` | **Confirmed:** Zero loading/error boundaries in admin tree. | No |
| **UX-ADM-002** | Native `confirm()` in 6 locations | `callbacks-client.tsx:66`<br>`media/page.tsx:198,239`<br>`departments/page.tsx:630`<br>`testimonials/page.tsx:157`<br>`careers-client.tsx:411` | **Confirmed:** Native `window.confirm()` active in all 6 lines. | No |
| **UX-ADM-003** | Password toggle `tabIndex=-1` & outline | `app/admin/login/page.tsx:219-232` | **Confirmed:** Keyboard focus blocked by `tabIndex={-1}` and `focus:outline-none`. | No |
| **UX-ADM-004** | Mobile header hides breadcrumb & search | `admin-shell.tsx:456, 479` | **Confirmed:** Hidden on `<sm` breakpoint via classes `hidden sm:block` & `hidden sm:inline-flex`. | No |
| **UX-ADM-005** | Appointments table lacks pagination & sort | `appointments-client.tsx:299-430`<br>`app/api/admin/appointments/route.ts:27` | **Confirmed:** Fetches all records at once with `.find(query).lean()`. No pagination or column sort. | **Yes:** Add `page`, `limit`, `sortBy`, `sortOrder` to API. |
| **UX-ADM-006** | Appointment cancellation without prompt | `appointments-client.tsx:405`<br>`models/Appointment.ts`<br>`app/api/admin/appointments/[id]/route.ts` | **Confirmed:** Single-click cancel with zero prompt and no reason stored. | **Yes:** Add optional `cancellationReason`, `cancelledBy`, `cancelledAt` to `AppointmentSchema` & PATCH API. |
| **UX-ADM-007** | Search inputs lack accessible label | 8 admin routes (appointments, doctors, careers, media, users, seo, testimonials, cms) | **Confirmed:** Placeholder-only input without `<Label>` or `aria-label`. | No |
| **UX-ADM-008** | Undersized touch targets (< 44px) | `callbacks-client.tsx:210` (`h-7 w-7`)<br>`appointments-client.tsx:396-424` (`h-7`)<br>`doctors/page.tsx:671` (`size-7`) | **Confirmed:** 28px buttons violate WCAG mobile touch standards. | No |
| **UX-ADM-009** | Hardcoded colors `#0f5c68` & slate | `media/page.tsx:308,322`<br>`navigation/page.tsx:208,235`<br>`users-client.tsx:470` | **Confirmed:** 20+ instances of `#0f5c68` teal and hardcoded slate/indigo classes. | No |
| **UX-ADM-010** | Callbacks lack search, pagination & notes | `callbacks-client.tsx:80-131`<br>`models/CallbackRequest.ts`<br>`app/api/admin/callbacks/route.ts` | **Confirmed:** Model already has `notes: { type: String }`, but UI and GET API ignore it. No search bar. | **Yes:** Add `search` (normalized phone/name) & pagination to GET API; support updating `notes`. |
| **UX-ADM-011** | Site config & Navigation unsaved changes | `site-config/page.tsx:36-120`<br>`navigation/page.tsx:67-100` | **Confirmed:** Tab switch or route change silently discards uncommitted edits. | No |
| **UX-ADM-012** | Testimonial close button lacks type & label | `testimonials/page.tsx:436-441` | **Confirmed:** Custom raw `<button>` without `type="button"` or `aria-label`. | No |
| **UX-ADM-013** | Doctors lack compact table density mode | `doctors/page.tsx:613-700` | **Confirmed:** Large card grid only. No table toggle for high-density OPD schedule scanning. | No |
| **UX-ADM-014** | SEO JSON-LD lacks validation before save | `seo/page.tsx:160-190`<br>`app/api/admin/seo/` | **Confirmed:** Raw textarea without client/server JSON syntax try-catch validation. | **Yes:** Add server-side JSON syntax check in API. |
| **UX-ADM-015** | Dead appointment components with dark mode bug | `components/admin/appointment-card.tsx:22`<br>`appointment-details-sheet.tsx` | **Confirmed:** Completely unimported/orphaned. `appointment-card.tsx` has broken `bg-red-50`. | No |
| **UX-ADM-016** | Dashboard lacks date filter & sidebar badge | `app/admin/(dashboard)/page.tsx`<br>`admin-shell.tsx:138-142` | **Confirmed:** All stats are lifetime-only; sidebar has no pending appointment count badge. | **Yes:** Add timeframe query param (`today`, `week`, `all`) to dashboard metrics. |

---

## 3. Shared Building Blocks (Reusable Foundation)

Fixes shuru karne se pehle ye 5 shared components/hooks create kiye jayenge taaki code repetitive na ho:

### A. `components/admin/confirm-dialog.tsx`
- Shadcn `AlertDialog` based.
- Props: `isOpen`, `onClose`, `onConfirm`, `title`, `description`, `confirmLabel`, `cancelLabel`, `variant: "destructive" | "default"`, `loading: boolean`.
- Optional: `showReasonSelect?: boolean`, `reasons?: string[]`, `reasonLabel?: string` (Used for appointment cancellation and lead removal).
- Imperative hook support: `useConfirm()`.
- Keyboard management: Escape / Cancel par focus wapas trigger element par; confirm hone par button disabled + spinner (double submit prevention).

### B. `hooks/use-unsaved-changes.ts`
- Tracks `isDirty: boolean`.
- Window level: `beforeunload` listener attached when `isDirty === true`.
- In-page navigation / tab change guard: `confirmLeave(onProceed: () => void)` jo unsaved dialog trigger karta hai agar user dirty state mein tab badalna chahe.

### C. `components/admin/data-table/` Helpers
- `DataTableHeader`: Clickable sort button with `aria-sort` indicators (`ArrowUpDown`, `ArrowUp`, `ArrowDown`).
- `DataTablePagination`: Page selector (`Previous`, `Next`, `Page X of Y`), items per page (`10`, `25`, `50`), aur "Showing X to Y of Total records" text.
- `DataTableSkeleton`: Shimmer placeholder rows to prevent layout shift (CLS).
- `DataTableEmpty`: Semantic empty state with descriptive text and "Reset filters" button.

### D. `components/admin/icon-button.tsx`
- Minimum **44x44px touch target** on mobile viewports (`min-h-[44px] min-w-[44px]` touch area padding while keeping inner visual icon tight and crisp).
- TypeScript strict enforcement: `aria-label` is a **required prop** (cannot be omitted).
- Automatic focus-visible outline (`focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-hidden`).

### E. `components/admin/admin-search-input.tsx`
- Reusable accessible search bar with required `label` prop (rendered as `aria-label` and visually hidden label).
- Search icon, clear button (`X`), and built-in debounce callback.

---

## 4. Phased Implementation Strategy

### Phase 1: Core Reliability, Resilience & Safety (P0 & P1 Quick Wins)
*Target: System crashes prevent karna, irreversible actions secure karna, aur unsaved data safe rakhna.*

1. **UX-ADM-001 (Loading & Error Boundaries):**
   - Create `app/admin/(dashboard)/loading.tsx` with dashboard skeleton cards and table shimmer rows.
   - Create `app/admin/(dashboard)/error.tsx` ('use client' error boundary with friendly message, error digest logging, and `reset()` retry button).
   - Create `app/admin/(dashboard)/not-found.tsx` (In-portal 404 with "Return to Dashboard" link).
2. **UX-ADM-002 (Native confirm() Removal):**
   - Replace `window.confirm()` in:
     - `app/admin/(dashboard)/callbacks/callbacks-client.tsx` (lead removal)
     - `app/admin/(dashboard)/media/page.tsx` (single asset delete & bulk delete)
     - `app/admin/(dashboard)/departments/page.tsx` (department delete)
     - `app/admin/(dashboard)/testimonials/page.tsx` (testimonial delete)
     - `app/admin/(dashboard)/careers/careers-client.tsx` (applicant delete)
   - Sabhi jagah shared `ConfirmDialog` integrate karna with exact consequences (e.g., "This image will be permanently removed from ImageKit CDN and MongoDB").
3. **UX-ADM-006 (Appointment Cancellation Guard & Audit):**
   - Schema update in `models/Appointment.ts`: Add optional `cancellationReason: string`, `cancelledBy: string`, `cancelledAt: Date`.
   - Update `app/api/admin/appointments/[id]/route.ts`: Validate status change to "cancelled" and save reason + user session info.
   - Update `appointments-client.tsx`: Open `ConfirmDialog` with cancellation reason dropdown (`"Doctor Unavailable"`, `"Patient Rescheduled"`, `"Patient No-Show"`, `"Duplicate Booking"`, `"Other"`) before submitting PATCH.
4. **UX-ADM-011 (Unsaved Changes Guard):**
   - Integrate `useUnsavedChanges` hook into `site-config/page.tsx` and `navigation/page.tsx`.
   - Show dirty indicator dot on active tabs; prompt user before discarding changes when switching tabs or navigating away.

---

### Phase 2: Accessibility & Inclusive Design (WCAG AA Compliance)
*Target: Keyboard navigation, screen reader access, and touch targets.*

1. **UX-ADM-003 (Login Keyboard Access):**
   - Update `app/admin/login/page.tsx`: Remove `tabIndex={-1}` from password show/hide button.
   - Add Tailwind v4 `focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-hidden` and `aria-pressed={showPassword}`.
2. **UX-ADM-007 (Accessible Search Labels):**
   - Replace raw search inputs with `AdminSearchInput` (with explicit `aria-label`) in:
     - `appointments-client.tsx`, `doctors/page.tsx`, `media/page.tsx`, `users/users-client.tsx`, `seo/page.tsx`, `testimonials/page.tsx`, `cms/page.tsx`, `careers-client.tsx`.
3. **UX-ADM-008 (44x44px Mobile Touch Targets):**
   - Replace 28px buttons in `callbacks-client.tsx`, `appointments-client.tsx`, and `doctors/page.tsx` with `IconButton` or touch-padded buttons meeting WCAG 2.2 AA (min 44px hit area).
4. **UX-ADM-012 (Modal Close Accessibility):**
   - Fix `testimonials/page.tsx` line 436: Add `type="button"` and `aria-label="Close testimonial dialog"`. Ensure focus returns to trigger on close.

---

### Phase 3: Navigation, Data Tables & Operations Hub
*Target: Real-world hospital desk workflows, table efficiency, and mobile experience.*

1. **UX-ADM-004 (Mobile Admin Topbar):**
   - Update `admin-shell.tsx`: On mobile (`<sm`), render a compact page title badge and a 44x44px icon-only Search button (`CommandPalette` trigger).
2. **UX-ADM-005 (Appointments Table Pagination & Sorting):**
   - Update `app/api/admin/appointments/route.ts` to support `page`, `limit`, `sortBy`, `sortOrder`.
   - Update `appointments-client.tsx`: Add sticky header, clickable sort headers, pagination footer (`Previous`, `Next`, rows per page), and sync state with URL query params.
3. **UX-ADM-010 (Callbacks Search, Pagination & Notes):**
   - Update `app/api/admin/callbacks/route.ts` to support debounced `search` (phone normalization: strip spaces/dashes) and pagination.
   - Update `callbacks-client.tsx`: Add search bar, pagination, and a slide-over/popover to view and edit `notes` (e.g., follow-up history).
4. **UX-ADM-013 (Doctors Directory View Mode Toggle):**
   - Add Card View vs Compact Table View toggle in `doctors/page.tsx`.
   - Store view preference in `localStorage` (read in `useEffect` to avoid hydration mismatch).
   - Table view displays Doctor Name, Department, OPD Room, Consultation Days/Timings, and Status.
5. **UX-ADM-015 (Revive Appointment Details & Dead Code Clean):**
   - Verify `appointment-card.tsx` (remove dead file after confirming zero references).
   - Connect `appointment-details-sheet.tsx` to `appointments-client.tsx` (table row click opens full patient booking details, medical notes, and insurance information).
   - Fix hardcoded `bg-red-50` styling in `appointment-details-sheet.tsx` to use `bg-destructive/10 text-destructive border-destructive/20`.
6. **UX-ADM-016 (Dashboard Timeframe & Sidebar Badges):**
   - Add timeframe filter (`Today`, `7 Days`, `All Time`) to `/admin` dashboard.
   - Update `admin-shell.tsx`: Sidebar item "Appointments" displays a dynamic pending emergency count badge (`aria-label="X pending appointments"`).

---

### Phase 4: Design System Consistency & Form Integrity
*Target: Zero design token bypasses and bulletproof data validation.*

1. **UX-ADM-009 (Design Tokens Normalization):**
   - Remove hardcoded hex `#0f5c68`, `#0c4b55`, `dark:bg-slate-900`, `bg-indigo-600` across `media/page.tsx`, `navigation/page.tsx`, and `users/users-client.tsx`.
   - Replace with design tokens: `bg-primary`, `text-primary-foreground`, `bg-card`, `text-muted-foreground`, `border-border`.
2. **UX-ADM-014 (SEO JSON-LD Realtime & Server Validation):**
   - In `seo/page.tsx`: Add realtime `JSON.parse()` syntax check on the JSON-LD textarea with visual status badge (`Valid JSON-LD` / `Syntax Error at line X, col Y`) and disable Save button on invalid JSON.
   - Add "Format JSON" beautifier button.
   - In `app/api/admin/seo/`: Add server-side JSON syntax validation try-catch before saving to MongoDB.

---

## 5. Extra Technical & Operational Protections

1. **Backend Authorization Guard:** All updated API routes (`/api/admin/appointments/[id]`, `/api/admin/callbacks/`, etc.) will strictly use `withAuth()` with required permissions (`APPOINTMENTS_STATUS`, `CALLBACKS_STATUS`).
2. **Audit Trail Logging:** Appointment cancellations and lead removals will log `timestamp`, `userId`, `userName`, `ip`, and `action` in console/database audit fields.
3. **TypeScript Strictness:** Har phase ke baad `npx tsc --noEmit` run hoga taaki koi type regression na aaye.
4. **Git Branch & Commit Plan:** Branch `ux/admin-fixes` par har finding ka alag commit hoga (`UX-ADM-001: add admin loading, error and not-found boundaries`, `UX-ADM-002: replace native confirm with Shadcn ConfirmDialog`, etc.).

---

## 6. Verification & Definition of Done

Har phase complete hone par ye automated aur manual checks run honge:
1. `npm run typecheck` (zero TypeScript errors)
2. `npm run lint` (zero ESLint errors)
3. Running app validation on 3 viewports: Mobile (375x812), Tablet (768x1024), Desktop (1440x900).
4. Dark mode and Light mode visual checks.
5. Final summary document: `audit/fix-report.md`.
