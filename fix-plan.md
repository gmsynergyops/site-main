# UI/UX & Bug Fix Plan (23 Issues)
**Project:** Synergy Super Speciality Hospital (`synergy-new-v3`)  
**Branch:** `fix/admin-and-public-bugs`  
**Engineer:** Senior Full-Stack Engineer  
**Status:** Awaiting User Approval  

---

## 1. Executive Summary & Root Cause Analysis

Neeche diye gaye table mein user ke dwara raise kiye gaye sabhi 23 issues ka root cause analysis aur exact target files mapped hain.

| Issue # | Area / Scope | Root Cause in Codebase | Proposed Fix & Impact | Priority |
|:---:|:---|:---|:---|:---:|
| **13** | `SingleServicePage.tsx:295,298` | Dynamic department mapping in `SingleServicePage.tsx` did not map `treatments` or `stats` from API; `department.treatments` is undefined on dynamic fetch, causing fatal crash on `department.treatments.items.map()`. | 1) Map `treatments` & `stats` in `SingleServicePage.tsx` dynamic transform.<br>2) Add safe optional chaining `department.treatments?.items?.map(...)` and conditional render blocks.<br>3) Add default treatments object in `models/Department.ts` and `buildDepartmentsFromLocalData()`. | **PRIORITY 1** |
| **P1.2**| All Public Routes | Dynamic slugs (services, doctors, leadership, media, blog) have never been systematically audited against database records across viewports. | Write a dedicated Playwright audit script (`tests/e2e/public-routes-audit.spec.ts`) that extracts all dynamic slugs from DB/JSON and loads every public route on Mobile (375px), Tablet (768px), and Desktop (1440px), asserting 0 console errors, 0 pageerrors, and zero 4xx/5xx status codes. | **PRIORITY 1** |
| **1** | Callbacks Badge Update Delay | `admin-shell.tsx` stores `pendingCounts` in isolated local component state fetched only once on initial mount; callbacks status update in `callbacks-client.tsx` has no channel to notify shell. | Create global `AdminCountsContext` (`components/admin/admin-counts-context.tsx`) with optimistic count update methods (`decrementCount`, `incrementCount`, `refreshCounts`). Callbacks client immediately triggers `decrementCount('pendingCallbacks')`. | **PRIORITY 2** |
| **2** | New Callback Sidebar Sync | Real-time entry updates table via polling/push, but sidebar count remains stale until full browser reload. | Add 60-second visibility-aware background polling (`document.visibilityState === 'visible'`) in `AdminCountsProvider` that revalidates `/api/admin/appointments` & `/api/admin/callbacks` counts silently. | **PRIORITY 2** |
| **3** | Emergency Appointment Mark Clearing | `emergency: true` is static in `models/Appointment.ts`; opening or changing status of an emergency appointment leaves `emergency: true` in DB. | Add `emergencyReviewed: { type: Boolean, default: false }` to `AppointmentSchema`. When appointment is opened in `AppointmentDetailsSheet` or status changes, PATCH endpoint marks `emergencyReviewed: true`, removing it immediately from dashboard & sidebar urgency count. | **PRIORITY 2** |
| **4** | Cancelled Appointment Lock & Exclusion | Cancelled appointments can still be edited via API/sheet, and are counted in appointment lists as standard rows. | 1) Server-side guard: Return HTTP 409 Conflict in `/api/admin/appointments/[id]` if `status === 'cancelled'`.<br>2) UI: Disable all edit/status triggers for cancelled rows with a 'Locked' indicator.<br>3) Exclude cancelled records from active counts. | **PRIORITY 2** |
| **5** | Collapsed Sidebar Alignment | `SidebarMenuButton` padding (`px-3 py-2`) and margin in `admin-shell.tsx` causes icon offset when sidebar collapses to icon-only rail mode. | Apply `group-data-[collapsible=icon]:p-0 group-data-[collapsible=icon]:justify-center` styles to ensure perfect 1:1 icon centering in collapsed state. | **PRIORITY 2** |
| **6** | Collapsed Sidebar Dot Indicator | Badge displays only when expanded; collapsed sidebar provides zero indication of pending/emergency items. | Add an absolute top-right dot indicator (`size-2 rounded-full bg-destructive animate-pulse ring-2 ring-sidebar`) visible specifically when sidebar state is collapsed (`hidden group-data-[collapsible=icon]:block`). | **PRIORITY 2** |
| **7** | Badge Color Contrast | Amber and destructive badges currently use low-contrast text colors (`text-amber-600` on subtle light amber backgrounds) failing WCAG AA (4.5:1). | Use semantic tokens with verified WCAG 2.2 AA contrast: Darkened foreground tokens (`text-amber-950 dark:text-amber-200 bg-amber-500/20 border-amber-500/40`) for emergency and pending alerts. | **PRIORITY 2** |
| **8** | Table Row Laggy Reload on Status Change | Status change handlers in `appointments-client.tsx` and `callbacks-client.tsx` call `fetchAppointments()` / `fetchCallbacks()` setting `loading=true`, causing whole table to unmount and re-render skeleton. | Implement **optimistic in-place row update**: mutate the matching row in local state immediately. If API call fails, rollback state and display Sonner error toast. | **PRIORITY 2** |
| **9** | Manual Table Reload Button | Tables lack an explicit refresh trigger for users who want to fetch fresh data on demand. | Add a standardized `Refresh` icon button with spinning state (`RotateCw`) in table toolbars. | **PRIORITY 2** |
| **10** | Date Range Filter on All Tables | No date filtering on Appointments, Callbacks, and Careers tables; cumulative records clutter view. | Create `components/admin/date-range-filter.tsx` with presets: `All`, `Today`, `Yesterday`, `Last 7 Days`, `This Week`, `This Month`. Synchronize with URL `dateFilter` param; backend converts to Asia/Kolkata timezone boundaries. | **PRIORITY 2** |
| **11** | Dashboard Charts & Graphs | Dashboard displays numerical cards and recent table only; lacks visual trend analytics. | Build dynamic Dashboard Charts using installed `@/components/ui/chart` & `recharts`: 1) Appointments Trend (Area/Line), 2) Callbacks Resolution (Bar), 3) Department Inquiries Split (Donut/Pie) with date range toggle and server aggregation. | **PRIORITY 4** |
| **12** | Navigation & Footer Long Scroll | Navigation page stacks hundreds of inputs in continuous layout causing excessive vertical scrolling. | Refactor form into Shadcn `Accordion` panels: Top Bar, Primary Menu Sections, Footer & Locations. Add dirty dot indicator on accordion headers to show unsaved changes per section. | **PRIORITY 3** |
| **14** | Doctor Form Checkboxes to Switches | `doctors/page.tsx` uses raw HTML `<input type="checkbox">` for senior status and homepage feature toggles. | Replace with Shadcn `<Switch>` component with accessible `<Label>` and clear on/off visual states. Styled checkboxes reserved for multi-select lists. | **PRIORITY 3** |
| **15** | Leadership Commitment Input to Textarea | Key commitments in `leadership/page.tsx` use single-line `<Input>`, truncating long pledge sentences. | Replace `commitmentEn` and `commitmentHi` inputs with `<Textarea rows={2}>` with auto-expanding capability. | **PRIORITY 3** |
| **16** | Leadership Opening Message Editable | `UniversalLeadershipPage.tsx` checks `if (staticData) return staticData` bypassing DB edits; opening message supporting paragraph is hardcoded in public view. | 1) Prioritize DB data in `UniversalLeadershipPage.tsx` with static fallback.<br>2) Add `supportingMessageEn` & `supportingMessageHi` to `models/Leader.ts` and Admin leadership form.<br>3) Render editable paragraph under 'From the Leadership' on public page. | **PRIORITY 3** |
| **17** | Media Center Draft/Published Dot Visual Feedback | Card status toggle dot lacks active color distinction, label, and accessible tooltip. | Refactor dot into a dual-state badge button with clear green (Published) / amber (Draft) badge, accessible `aria-pressed`, and hover tooltip. | **PRIORITY 3** |
| **18** | Media Center Media Inputs Layout | ImageKit uploader and text inputs inside `media-center/page.tsx` flex groups overflow or overlap on tablet/mobile screens. | Redesign media asset input layout: separate URL preview card, clear (X) button, ImageKit upload trigger button, and responsive image thumbnail. | **PRIORITY 3** |
| **19** | Media Center Form Featured & Active Missing | Drawer form state has `featured` and `isActive`, but JSX omits interactive switch controls. | Add explicit `<Switch>` controls for **Featured Highlight** and **Published / Active** in Media Center drawer form. | **PRIORITY 3** |
| **20** | Testimonials Written Story Image Asset Default | `EMPTY_TESTIMONIAL` defaults `image: "/patients/anita.jpeg"`; written reviews show broken/non-existent image. | Set default `image: ""` in state; when `type === 'written'`, hide image uploader completely from form and do not save image URL. | **PRIORITY 3** |
| **21** | Testimonials Video Reel Defaults | `EMPTY_TESTIMONIAL` defaults to hardcoded `/videos/testimonials/mahaveeram.mp4`. | Remove hardcoded media defaults; form starts with empty `videoUrl: ""` and requires valid URL or ImageKit upload. | **PRIORITY 3** |
| **22** | Testimonials Video Reel Written Content Field | Form renders `storyEn` and `storyHi` for video reels, but public video reel player only displays video and title. | Conditionally hide `storyEn` & `storyHi` textareas when `type === 'video'`, clean payload before API submission. | **PRIORITY 3** |
| **23** | SEO Studio Asset Input Rendering | OG Image asset input in `seo/page.tsx` lacks remove button, has broken aspect ratio box and squished upload button. | Format OG Image field with standard ImageKit asset card, 1.91:1 social banner preview, clear button, and direct URL input. | **PRIORITY 3** |

---

## 2. Technical Stack & Implementation Architecture

1. **Framework:** Next.js 16.2.6 (App Router, Server Components, Client Boundaries), React 19.2.4.
2. **Styling & Design System:** Tailwind CSS v4, Semantic design tokens (`bg-primary`, `bg-card`, `border-border`, `text-muted-foreground`), Radix primitives, Lucide icons.
3. **Charts:** Recharts `^3.8.0` (already installed in `package.json`) + `@/components/ui/chart.tsx` (already present). Zero new packages required!
4. **Database:** MongoDB Atlas via Mongoose. Schema changes will have default fallbacks to ensure 100% backward compatibility:
   - `models/Appointment.ts`: Add `emergencyReviewed` (Boolean, default `false`), `emergencyReviewedAt` (Date).
   - `models/Leader.ts`: Add `supportingMessageEn` (String, default `""`), `supportingMessageHi` (String, default `""`).
   - `models/Department.ts`: Ensure default `{ titleEn: "Treatments & Procedures", titleHi: "उपचार एवं प्रक्रियाएं", items: [] }`.

---

## 3. Phased Execution Roadmap

### Phase 1: PRIORITY 1 — Public Page Crash & Playwright Audit
1. **Fix `SingleServicePage.tsx` Crash:**
   - Map `treatments` and `stats` in `SingleServicePage.tsx` dynamic API handler.
   - Wrap treatments side in `{department.treatments?.items && department.treatments.items.length > 0 && (...) }`.
   - Wrap stats section in `{department.stats?.items && department.stats.items.length > 0 && (...) }`.
   - Ensure safe defaults in `useDepartmentsData.ts` and `models/Department.ts`.
2. **Playwright Public Route Audit Script:**
   - Create `tests/e2e/public-routes-audit.spec.ts`.
   - Fetch all dynamic slugs:
     - Departments: `/services/[slug]`
     - Cancer types: `/cancer-care/[slug]`
     - Doctors: `/doctors/[slug]`
     - Leadership: `/leadership/[slug]`
     - Media & Press: `/media-center`, `/press-releases/[id]`
     - Static core pages: `/`, `/about`, `/the-synergy-story`, `/contact`, `/careers`, `/book-appointment`, `/privacy-policy`, `/terms-and-conditions`.
   - Test across 3 viewports: Mobile (375x812), Tablet (768x1024), Desktop (1440x900).
   - Listen to `page.on('console')`, `page.on('pageerror')`, and HTTP response codes. Fix any discovered bugs immediately.

### Phase 2: PRIORITY 2 — Real-Time Sidebar, Badges & Table Optimizations
1. **Shared Store / Context for Admin Counts:**
   - Create `components/admin/admin-counts-context.tsx`.
   - Wrap `admin-shell.tsx` with `AdminCountsProvider`.
   - Provide `decrementCount`, `incrementCount`, and `refreshCounts`.
   - Add visibility-aware 60s background revalidation.
2. **Emergency Appointment Clearing:**
   - Update `models/Appointment.ts` and PATCH `/api/admin/appointments/[id]`.
   - When appointment is viewed in details sheet or status changes, mark `emergencyReviewed: true` and decrement count immediately.
3. **Cancelled Appointment Locking:**
   - In `/api/admin/appointments/[id]`: Reject updates to cancelled appointments with HTTP 409 Conflict.
   - In UI: Disable status select and action buttons on cancelled rows with "Cancelled (Locked)" badge. Exclude from pending/emergency counts.
4. **Collapsed Sidebar & Badge A11y:**
   - Fix icon alignment in collapsed state (`group-data-[collapsible=icon]:p-0 group-data-[collapsible=icon]:justify-center`).
   - Add dot indicator on top-right of collapsed icons.
   - Update badge colors to WCAG AA compliant contrast in light and dark mode.
5. **Table In-Place Optimistic Updates & Refresh Button:**
   - In `appointments-client.tsx` and `callbacks-client.tsx`, update row state locally without full table unmount/skeleton.
   - Add `Refresh` icon button in toolbars with spinning animation.
6. **Reusable Date Range Filter:**
   - Create `components/admin/date-range-filter.tsx` (`All`, `Today`, `Yesterday`, `Last 7 Days`, `This Week`, `This Month`).
   - Connect to backend query parameters with Asia/Kolkata date calculations.

### Phase 3: PRIORITY 3 — Admin Forms & Content Modules
1. **Doctor Forms (Issue 14):**
   - Replace raw checkboxes with `<Switch>` in `doctors/page.tsx` (senior doctor, homepage featured).
2. **Leadership Module (Issues 15 & 16):**
   - In `leadership/page.tsx`: Replace commitment single-line inputs with `<Textarea rows={2}>`.
   - Add `supportingMessageEn` / `supportingMessageHi` fields to `Leader` model, admin drawer, and public `LeadershipMessagePage.tsx` and `OurLeaders.tsx`.
   - Update `UniversalLeadershipPage.tsx` to prioritize DB records over static data.
3. **Media Center (Issues 17, 18, 19):**
   - Replace draft/published dot with an explicit, high-contrast toggle button with status badge.
   - Clean up media input layout (ImageKit uploader, URL input, preview thumbnail, remove button).
   - Add `<Switch>` controls for `Featured` and `Active / Published` inside the Drawer form.
4. **Patient Testimonials (Issues 20, 21, 22):**
   - Remove default `"anita.jpeg"` and `"mahaveeram.mp4"` from `EMPTY_TESTIMONIAL`.
   - Hide image field when `type === 'written'`.
   - Remove written story fields (`storyEn`, `storyHi`) when `type === 'video'`.
5. **SEO Studio (Issue 23):**
   - Fix asset input rendering with standard preview, remove button, and responsive layout.
6. **Navigation Accordions (Issue 12):**
   - Wrap `navigation/page.tsx` into logically grouped Shadcn `Accordion` panels (Top Bar, Menu Sections, Footer & Locations) with dirty indicators on panel headers.

### Phase 4: PRIORITY 4 — Dashboard Analytics & Charts
1. **Dashboard Aggregations & Recharts:**
   - Create server-side aggregation API route `/api/admin/dashboard/analytics`:
     - Appointments timeline trend (confirmed vs pending vs cancelled over selected timeframe).
     - Callbacks resolution status split.
     - Department-wise inquiry volume.
   - Build `components/admin/dashboard-charts.tsx` using `recharts` and `@/components/ui/chart.tsx` with loading skeleton, empty states, and full dark/light mode compatibility.
   - Wire into `app/admin/(dashboard)/page.tsx`.

---

## 4. Verification & Quality Gates

Each phase will undergo rigorous verification before committing:
1. `npx tsc --noEmit` -> Must return exit code 0.
2. `npm run lint` -> Must pass without ESLint errors.
3. Playwright E2E suite -> All public and admin routes must pass on 3 viewports.
4. Git Commits -> Structured commit per priority group.
5. Final Deliverable -> `audit/fix-report.md` updated with exact changes, files, and manual verification checklist.
