# Evidence-Based UI/UX Audit Report: Admin Portal
**Project:** Synergy Super Speciality Hospital & Cancer Institute (synergy-new-v3)  
**Target Scope:** All Admin Routes (`/admin`, `/admin/login`, `/admin/appointments`, `/admin/callbacks`, `/admin/careers`, `/admin/cms`, `/admin/departments`, `/admin/doctors`, `/admin/leadership`, `/admin/media`, `/admin/media-center`, `/admin/navigation`, `/admin/seo`, `/admin/site-config`, `/admin/testimonials`, `/admin/users`)  
**Auditor Mode:** Read-Only Audit (Findings & Recommendations based on `AI Agent se UI UX Improvements Dhundhne ki Guide.md`)  
**Timestamp:** 2026-10-29  

---

## 1. Executive Summary

Synergy Hospital ka Admin & CMS Portal ek comprehensive operational tool hai jo patient appointments, emergency triage, doctor schedules, bilingual CMS aur ImageKit media host karta hai. Halanki iska visual baseline (Cosmic night theme, Lucide icons, Shadcn UI) aakarshak hai, lekin **hospital operational efficiency, accessibility (WCAG AA), table data handling, aur user control** ke parameters par critical gaps paye gaye hain.

### Key Metrics Tracked
| Metric | Current State | Target Post-Fix |
|---|---|---|
| **Loading / Error UI States Coverage** | **0%** (0 loading.tsx / error.tsx) | **100%** across all dashboard subroutes |
| **Native `confirm()` Modals** | **6 occurrences** (destroys UX consistency) | **0** (Replaced by accessible Shadcn Alert Dialogs) |
| **Accessible Form Labels on Search Inputs** | **0%** (All rely on placeholder only) | **100%** with `aria-label` or `<Label>` |
| **Table Pagination & Column Sorting** | **0%** (Infinite unpaginated rows) | **100%** on Appointments, Callbacks, Media, Careers |
| **Hardcoded Color Violations** | **20+ instances** (`#0f5c68`, `bg-slate-100`) | **0** (All using `--primary` & `--card` tokens) |
| **Undersized Mobile Touch Targets** | **Multiple < 28px buttons** | **Minimum 44x44px** on mobile viewports |

---

## 2. Top 10 Quick Wins (High Impact, Low Effort)

Ye wo 10 fixes hain jo kam se kam code change mein maximum UX aur reliability boost dete hain:

| Rank | ID | Title | Route | File:Line | Effort | Impact |
|:---:|:---:|:---|:---|:---|:---:|:---:|
| 1 | **UX-ADM-001** | Add Next.js `loading.tsx` & `error.tsx` UI boundary cards | `/admin/*` | `app/admin/(dashboard)/loading.tsx` | **S** | **P0** |
| 2 | **UX-ADM-003** | Fix keyboard focus & remove `tabIndex=-1` on Login password toggle | `/admin/login` | [page.tsx:219-232](file:///d:/VIACAM-PRODUCTIONS/synergy-new-v3/app/admin/login/page.tsx#L219-L232) | **S** | **P1** |
| 3 | **UX-ADM-006** | Add confirmation dialog before cancelling an appointment | `/admin/appointments` | [appointments-client.tsx:405-414](file:///d:/VIACAM-PRODUCTIONS/synergy-new-v3/app/admin/%28dashboard%29/appointments/appointments-client.tsx#L405-L414) | **S** | **P1** |
| 4 | **UX-ADM-007** | Add `aria-label` to all search inputs across 8 admin pages | Multi-route | Multiple files (e.g. [appointments:254](file:///d:/VIACAM-PRODUCTIONS/synergy-new-v3/app/admin/%28dashboard%29/appointments/appointments-client.tsx#L254)) | **S** | **P1** |
| 5 | **UX-ADM-012** | Fix Testimonial modal Close button missing `type="button"` & `aria-label` | `/admin/testimonials` | [page.tsx:436-441](file:///d:/VIACAM-PRODUCTIONS/synergy-new-v3/app/admin/%28dashboard%29/testimonials/page.tsx#L436-L441) | **S** | **P1** |
| 6 | **UX-ADM-004** | Show page title & search icon in mobile admin topbar | `/admin/*` | [admin-shell.tsx:456,479](file:///d:/VIACAM-PRODUCTIONS/synergy-new-v3/app/admin/%28dashboard%29/admin-shell.tsx#L456) | **S** | **P1** |
| 7 | **UX-ADM-014** | Add realtime JSON syntax validation to SEO JSON-LD field | `/admin/seo` | [page.tsx:160-190](file:///d:/VIACAM-PRODUCTIONS/synergy-new-v3/app/admin/%28dashboard%29/seo/page.tsx#L160-L190) | **S** | **P1** |
| 8 | **UX-ADM-008** | Increase touch target size of table row icon buttons to min 36-44px | `/admin/callbacks` | [callbacks-client.tsx:210](file:///d:/VIACAM-PRODUCTIONS/synergy-new-v3/app/admin/%28dashboard%29/callbacks/callbacks-client.tsx#L210) | **S** | **P1** |
| 9 | **UX-ADM-015** | Integrate `appointment-details-sheet.tsx` & clean legacy dead code | `/admin/appointments` | [appointment-card.tsx:22](file:///d:/VIACAM-PRODUCTIONS/synergy-new-v3/components/admin/appointment-card.tsx#L22) | **S** | **P2** |
| 10 | **UX-ADM-016** | Add pending appointment badge count to Sidebar navigation item | `/admin/*` | [admin-shell.tsx:138-142](file:///d:/VIACAM-PRODUCTIONS/synergy-new-v3/app/admin/%28dashboard%29/admin-shell.tsx#L138-L142) | **S** | **P2** |

---

## 3. Prioritized Detailed Findings (Severity Sorted)

### 🔴 Severity P0: Blocker / Missing Core Architecture

#### [UX-ADM-001] Missing `loading.tsx`, `error.tsx`, and `not-found.tsx` UI States across all Admin Routes
- **Category:** UI States & Resilience
- **Page:** All `/admin/*` routes
- **Viewport:** All
- **Evidence:**
  - Code: `app/admin/(dashboard)/layout.tsx:1-19` (No boundary files present in directory tree)
- **Problem:**
  Jab user admin dashboard ke andar navigate karta hai (jaise `/admin/appointments` se `/admin/departments`), jab tak server components ya database resolve nahi hota tab tak screen par koi loading skeleton ya spinner nahi aata. Agar MongoDB Atlas connection timeout ya query failure hoti hai, to poora admin dashboard crash hokar generic unstyled Next.js 500 error throw karta hai.
- **Why It Matters:**
  Nielsen Heuristic: *Visibility of system status* & *Help users recognize, diagnose, and recover from errors*. Hospital operations portal mein duty manager ko hamesha pata hona chahiye ki system data fetch kar raha hai ya error aane par 'Retry' ka button milna chahiye.
- **Suggested Fix:**
  1. `app/admin/(dashboard)/loading.tsx` banayein jisme header bar skeleton aur stat cards / table row skeletons render hon.
  2. `app/admin/(dashboard)/error.tsx` banayein jisme user-friendly alert, error message, aur `reset()` trigger karne wala button ho.
- **Effort:** **S** | **Confidence:** **High**

---

### 🟠 Severity P1: High Friction & Accessibility Blockers

#### [UX-ADM-002] Native Browser `window.confirm()` Used for Destructive Deletions
- **Category:** User Control & Error Prevention
- **Page:** `/admin/callbacks`, `/admin/media`, `/admin/departments`, `/admin/testimonials`, `/admin/careers`
- **Viewport:** All
- **Evidence:**
  - [callbacks-client.tsx:66](file:///d:/VIACAM-PRODUCTIONS/synergy-new-v3/app/admin/%28dashboard%29/callbacks/callbacks-client.tsx#L66): `if (!confirm("Are you sure you want to remove this callback lead?")) return;`
  - [media/page.tsx:198](file:///d:/VIACAM-PRODUCTIONS/synergy-new-v3/app/admin/%28dashboard%29/media/page.tsx#L198): `if (!confirm("Are you sure you want to delete this asset from ImageKit and the database?")) return;`
  - [media/page.tsx:239](file:///d:/VIACAM-PRODUCTIONS/synergy-new-v3/app/admin/%28dashboard%29/media/page.tsx#L239): `if (!confirm(\`Delete ${selectedIds.length} asset(s) from ImageKit and database?\`)) return;`
  - [departments/page.tsx:630](file:///d:/VIACAM-PRODUCTIONS/synergy-new-v3/app/admin/%28dashboard%29/departments/page.tsx#L630): `if (!confirm(\`Are you sure you want to delete "${name}"? This action cannot be undone.\`)) return;`
  - [testimonials/page.tsx:157](file:///d:/VIACAM-PRODUCTIONS/synergy-new-v3/app/admin/%28dashboard%29/testimonials/page.tsx#L157): `if (!confirm(\`Are you sure you want to delete testimonial of "${name}"?\`)) return;`
  - [careers-client.tsx:411](file:///d:/VIACAM-PRODUCTIONS/synergy-new-v3/app/admin/%28dashboard%29/careers/careers-client.tsx#L411): `if (!confirm("Are you sure you want to delete this applicant record?")) return;`
- **Problem:**
  Browser ka synchronous pop-up execution freeze karta hai, mobile browsers par unstyled dialog dikhata hai, dark theme support nahi karta, aur user ko recovery ya explicit confirmation details nahi deta.
- **Why It Matters:**
  Nielsen Heuristic: *Consistency and standards* & *Error prevention*. Hospital database mein real leads aur media bina standard confirmation modal ke delete hona unsafe hai.
- **Suggested Fix:**
  Shadcn `AlertDialog` reuse karein jisme Red destructive button, Cancel button, aur exact consequence mention ho.
- **Effort:** **M** | **Confidence:** **High**

---

#### [UX-ADM-003] Password Toggle Button in Admin Login has `focus:outline-none` and `tabIndex={-1}`
- **Category:** Accessibility & Keyboard Navigation
- **Page:** `/admin/login`
- **Viewport:** All
- **Evidence:**
  - [page.tsx:219-232](file:///d:/VIACAM-PRODUCTIONS/synergy-new-v3/app/admin/login/page.tsx#L219-L232):
  ```tsx
  <button
    type="button"
    onClick={() => setShowPassword(!showPassword)}
    className="absolute right-3 top-2.5 text-muted-foreground hover:text-foreground focus:outline-none transition-colors"
    tabIndex={-1}
    aria-label={showPassword ? "Hide password" : "Show password"}
  >
  ```
- **Problem:**
  `tabIndex={-1}` keyboard Tab sequence se button ko completely nikaal deta hai, aur `focus:outline-none` focus ring ko eliminate kar deta hai.
- **Why It Matters:**
  WCAG 2.1.1 Keyboard Accessible & 2.4.7 Focus Visible violation. Keyboard-only users temporary password dekhne ke liye click nahi kar sakte.
- **Suggested Fix:**
  `tabIndex={-1}` remove karein aur `focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-hidden rounded-md` jodein.
- **Effort:** **S** | **Confidence:** **High**

---

#### [UX-ADM-004] Mobile Admin Header Completely Hides Breadcrumbs & Command Palette Search
- **Category:** Responsive & Navigation IA
- **Page:** All `/admin/*` routes
- **Viewport:** Mobile (375px - 768px)
- **Evidence:**
  - [admin-shell.tsx:456](file:///d:/VIACAM-PRODUCTIONS/synergy-new-v3/app/admin/%28dashboard%29/admin-shell.tsx#L456): `<Breadcrumb className="hidden sm:block">`
  - [admin-shell.tsx:479](file:///d:/VIACAM-PRODUCTIONS/synergy-new-v3/app/admin/%28dashboard%29/admin-shell.tsx#L479): `<Button ... className="hidden sm:inline-flex items-center gap-2 ...">`
- **Problem:**
  Mobile par header sirf ek hamburger icon aur right side avatar dikhata hai. Admin ko screen par pata nahi chalta ki wo kaun se section mein hai aur na hi topbar se search bar open hota hai.
- **Why It Matters:**
  Nielsen Heuristic: *Recognition rather than recall*. Mobile viewports par hospital managers navigate karte waqt orientation kho dete hain.
- **Suggested Fix:**
  Mobile screens ke liye active section name ka chhota badge render karein aur search ka icon-only button (`<Search className="size-4" />`) mobile par visible rakhein.
- **Effort:** **S** | **Confidence:** **High**

---

#### [UX-ADM-005] Appointments Hub Lacks Table Pagination, Sorting, and Sticky Header
- **Category:** Data Tables & Admin Extra
- **Page:** `/admin/appointments`
- **Viewport:** All
- **Evidence:**
  - [appointments-client.tsx:299-430](file:///d:/VIACAM-PRODUCTIONS/synergy-new-v3/app/admin/%28dashboard%29/appointments/appointments-client.tsx#L299-L430)
- **Problem:**
  Table bina pagination ke render hoti hai. Agar 200 appointments aati hain to ek saath render hokar page freeze hota hai. Header sticky nahi hai, isliye scroll karne par columns (Patient, Contact, Slot, Priority) samajh nahi aate. Columns par sort (Date asc/desc, Emergency first) click nahi hota.
- **Why It Matters:**
  Admin panel standard: *Tables: sorting, filtering, pagination, sticky header, bulk actions, row density*.
- **Suggested Fix:**
  Shadcn Table pagination controls (`Page X of Y`, rows per page dropdown), `sticky top-0 bg-card z-10` on TableHeader, aur clickable sort indicators jodein.
- **Effort:** **M** | **Confidence:** **High**

---

#### [UX-ADM-006] Cancelling an Appointment Triggers Instant Deletion/Update with No Reason or Confirmation
- **Category:** User Control & Error Prevention
- **Page:** `/admin/appointments`
- **Viewport:** All
- **Evidence:**
  - [appointments-client.tsx:405-414](file:///d:/VIACAM-PRODUCTIONS/synergy-new-v3/app/admin/%28dashboard%29/appointments/appointments-client.tsx#L405-L414):
  ```tsx
  <Button size="sm" variant="ghost" onClick={() => updateStatus(a._id, "cancelled")}>
    Cancel
  </Button>
  ```
- **Problem:**
  Staff se accidental click hote hi patient ka doctor appointment turant cancel ho jata hai bina kisi warning ya cancellation reason (e.g. "Doctor on leave", "Patient reschedule") ke.
- **Why It Matters:**
  Medical risk: Patient hospital aayega aur pata chalega appointment accidental click se cancel ho gayi.
- **Suggested Fix:**
  Confirmation dialog open karein jisme reason select karne ka dropdown ho aur staff confirm karne par hi status update ho.
- **Effort:** **S** | **Confidence:** **High**

---

#### [UX-ADM-007] Search Inputs Across 8 Admin Routes Rely Solely on Placeholder (No Accessible Label)
- **Category:** Forms & Accessibility
- **Page:** `/admin/appointments`, `/admin/doctors`, `/admin/careers`, `/admin/media`, `/admin/users`, `/admin/seo`, `/admin/testimonials`, `/admin/cms`
- **Viewport:** All
- **Evidence:**
  - [appointments-client.tsx:254](file:///d:/VIACAM-PRODUCTIONS/synergy-new-v3/app/admin/%28dashboard%29/appointments/appointments-client.tsx#L254): `<Input placeholder="Search by patient name, phone..." />`
  - [doctors/page.tsx:489](file:///d:/VIACAM-PRODUCTIONS/synergy-new-v3/app/admin/%28dashboard%29/doctors/page.tsx#L489): `<Input placeholder="Search by doctor name..." />`
  - [media/page.tsx:348](file:///d:/VIACAM-PRODUCTIONS/synergy-new-v3/app/admin/%28dashboard%29/media/page.tsx#L348): `<Input placeholder="Search by name, tag, alt text..." />`
  - [users/users-client.tsx:372](file:///d:/VIACAM-PRODUCTIONS/synergy-new-v3/app/admin/%28dashboard%29/users/users-client.tsx#L372): `<Input placeholder="Search staff by name or email..." />`
- **Problem:**
  W3C guidelines ke mutabiq placeholder is not a label. Placeholder text focus par gayab ho jata hai aur contrast aksar low hota hai. Screen readers input ka purpose announce nahi kar pate.
- **Why It Matters:**
  WCAG 2.2 SC 3.3.2 & 4.1.2 violations.
- **Suggested Fix:**
  Har search input mein `aria-label="Search appointments..."` attribute add karein.
- **Effort:** **S** | **Confidence:** **High**

---

#### [UX-ADM-008] Undersized Touch Targets (< 44x44px) on Table Actions
- **Category:** Mobile & Accessibility
- **Page:** `/admin/callbacks`, `/admin/appointments`, `/admin/doctors`
- **Viewport:** Mobile & Tablet
- **Evidence:**
  - [callbacks-client.tsx:210](file:///d:/VIACAM-PRODUCTIONS/synergy-new-v3/app/admin/%28dashboard%29/callbacks/callbacks-client.tsx#L210): `<Button size="sm" variant="ghost" className="h-7 w-7 p-0 ...">` (28x28px)
  - [appointments-client.tsx:396-424](file:///d:/VIACAM-PRODUCTIONS/synergy-new-v3/app/admin/%28dashboard%29/appointments/appointments-client.tsx#L396-L424): Action buttons `h-7 px-2 text-[11px]` (28px height)
- **Problem:**
  28px buttons par mobile finger se tap karna frustrating hota hai aur saath wale button par mis-click hone ka khatra rehta hai.
- **Why It Matters:**
  WCAG 2.2 Target Size violation. Touch devices par minimum 44px (ya minimum 24px with surrounding padding) standard hai.
- **Suggested Fix:**
  Touch screens ke liye `min-h-[36px] min-w-[36px]` ya padding expander utility add karein.
- **Effort:** **S** | **Confidence:** **High**

---

#### [UX-ADM-010] Callback Requests Lacks Search Bar, Pagination & Follow-up Remarks
- **Category:** Data Tables & Admin Flow
- **Page:** `/admin/callbacks`
- **Viewport:** All
- **Evidence:**
  - [callbacks-client.tsx:80-131](file:///d:/VIACAM-PRODUCTIONS/synergy-new-v3/app/admin/%28dashboard%29/callbacks/callbacks-client.tsx#L80-L131)
- **Problem:**
  Callback screen par search bar bilkul nahi hai. Reception desk 100 leads mein se kisi specific patient ka phone number filter nahi kar sakti. Aur call karne ke baad "Patient will visit on Monday" likhne ka koi remark field nahi hai.
- **Why It Matters:**
  Front-desk efficiency drop aur duplicate patient calls.
- **Suggested Fix:**
  Search input with phone filter add karein aur quick remark dialog box jodein.
- **Effort:** **M** | **Confidence:** **High**

---

#### [UX-ADM-011] Unsaved Changes Lost Silently on Multi-Tab Forms (Site Config & Navigation)
- **Category:** User Control & Data Loss
- **Page:** `/admin/site-config`, `/admin/navigation`
- **Viewport:** All
- **Evidence:**
  - [site-config/page.tsx:36-120](file:///d:/VIACAM-PRODUCTIONS/synergy-new-v3/app/admin/%28dashboard%29/site-config/page.tsx#L36-L120)
  - [navigation/page.tsx:67-100](file:///d:/VIACAM-PRODUCTIONS/synergy-new-v3/app/admin/%28dashboard%29/navigation/page.tsx#L67-L100)
- **Problem:**
  Agar admin ambulance number ya Google map link edit karta hai aur bina 'Save' dabaye dusre tab ya sidebar link par click karta hai, changes bina warning ke reset ho jate hain.
- **Why It Matters:**
  Hospital configuration details lose hona critical administrative friction hai.
- **Suggested Fix:**
  Form dirty state track karein aur unsaved changes hone par visual badge ya confirmation alert dikhayein.
- **Effort:** **M** | **Confidence:** **High**

---

#### [UX-ADM-012] Testimonials Modal Close Button Missing `type="button"` and Accessible Label
- **Category:** Accessibility & Forms
- **Page:** `/admin/testimonials`
- **Viewport:** All
- **Evidence:**
  - [page.tsx:436-441](file:///d:/VIACAM-PRODUCTIONS/synergy-new-v3/app/admin/%28dashboard%29/testimonials/page.tsx#L436-L441):
  ```tsx
  <button onClick={() => setIsModalOpen(false)}>
    <X className="w-5 h-5" />
  </button>
  ```
- **Problem:**
  Bina `type="button"` ke button form submit kar sakta hai, aur bina `aria-label="Close dialog"` ke screen reader users ko button ka action pata nahi chalta.
- **Suggested Fix:**
  `<button type="button" aria-label="Close dialog" onClick=...>` add karein.
- **Effort:** **S** | **Confidence:** **High**

---

#### [UX-ADM-014] SEO Structured Data (JSON-LD) Lacks Realtime Validation Before Save
- **Category:** Forms & Data Integrity
- **Page:** `/admin/seo`
- **Viewport:** All
- **Evidence:**
  - [page.tsx:160-190](file:///d:/VIACAM-PRODUCTIONS/synergy-new-v3/app/admin/%28dashboard%29/seo/page.tsx#L160-L190)
- **Problem:**
  Textarea mein raw JSON enter hota hai. Agar koi comma ya bracket miss ho jaye to invalid JSON save ho jata hai jisse Google Rich Snippets fail hote hain.
- **Suggested Fix:**
  Real-time syntax validator badge (`Valid JSON` / `Syntax Error at line X`) aur invalid JSON par Save button disable karein.
- **Effort:** **S** | **Confidence:** **High**

---

### 🟡 Severity P2: Design System Consistency & Polish

#### [UX-ADM-009] Hardcoded Colors (`#0f5c68`, `bg-slate-100`, `text-indigo-600`) Bypass Design Tokens
- **Category:** Design System
- **Page:** `/admin/media`, `/admin/navigation`, `/admin/users`, `/admin/testimonials`
- **Evidence:**
  - [media/page.tsx:308,322,330,338](file:///d:/VIACAM-PRODUCTIONS/synergy-new-v3/app/admin/%28dashboard%29/media/page.tsx#L308)
  - [navigation/page.tsx:208,223,235](file:///d:/VIACAM-PRODUCTIONS/synergy-new-v3/app/admin/%28dashboard%29/navigation/page.tsx#L208)
  - [users-client.tsx:470,664](file:///d:/VIACAM-PRODUCTIONS/synergy-new-v3/app/admin/%28dashboard%29/users/users-client.tsx#L470)
- **Problem:**
  Portal ke standard purple/violet brand tokens ke bajaye outdated hardcoded teal `#0f5c68` aur slate/indigo classes use ho rahi hain, jo dark/light theme switch par visual mismatch karti hain.
- **Suggested Fix:**
  Sabhi hardcoded values ko Shadcn semantic tokens (`bg-primary`, `text-primary-foreground`, `bg-muted`, `border-border`) se replace karein.
- **Effort:** **M** | **Confidence:** **High**

---

#### [UX-ADM-013] Doctors Directory Only has Card View (Lacks Compact Table View Mode)
- **Category:** Data Tables & Density
- **Page:** `/admin/doctors`
- **Evidence:**
  - [page.tsx:613-700](file:///d:/VIACAM-PRODUCTIONS/synergy-new-v3/app/admin/%28dashboard%29/doctors/page.tsx#L613-L700)
- **Problem:**
  30+ doctors ko browse karne ke liye lambi cards grid scroll karni padti hai. Quick scanning ke liye compact table view ka option nahi hai.
- **Suggested Fix:**
  Card View vs Table View toggle switch provide karein.
- **Effort:** **M** | **Confidence:** **High**

---

#### [UX-ADM-015] Unused Legacy Appointment Components in Codebase with Dark Mode Bug
- **Category:** Code Hygiene & Design System
- **Page:** `/admin/appointments`
- **Evidence:**
  - `components/admin/appointment-card.tsx:22`: `border-red-500 bg-red-50` (hardcoded light-mode red)
  - `components/admin/appointment-details-sheet.tsx`: Completely orphaned
- **Problem:**
  Dead code maintainability issue create karta hai. Meanwhile `/admin/appointments` table mein patient details dekhne ke liye koi slide-over sheet nahi hai jo is component ko use karke easily solve ho sakti hai.
- **Suggested Fix:**
  `appointment-details-sheet.tsx` ko active `appointments-client.tsx` table ke saath bind karein taaki table row par click karte hi patient ki poori history aur notes slide drawer mein khulein.
- **Effort:** **S** | **Confidence:** **High**

---

#### [UX-ADM-016] Dashboard Overview Lacks Date Range Filter and Sidebar Emergency Alert Badge
- **Category:** Navigation & Operations Hub
- **Page:** `/admin`
- **Evidence:**
  - [page.tsx:69-83](file:///d:/VIACAM-PRODUCTIONS/synergy-new-v3/app/admin/%28dashboard%29/page.tsx#L69-L83)
  - [admin-shell.tsx:138-142](file:///d:/VIACAM-PRODUCTIONS/synergy-new-v3/app/admin/%28dashboard%29/admin-shell.tsx#L138-L142)
- **Problem:**
  Dashboard ke sabhi stat cards lifetime counts dikhate hain (Today / This Month ka filter nahi hai). Saath hi sidebar ke "Appointments" link par pending/emergency badge counter nahi aata.
- **Suggested Fix:**
  Sidebar item par dynamic badge (`3 pending`) add karein aur dashboard par period filter (`Today`, `All-Time`) toggle jodein.
- **Effort:** **M** | **Confidence:** **High**

---

## 4. Heuristic Evaluation Summary (Nielsen 10 Principles)

| Heuristic | Status | Key Improvement Area |
|---|:---:|---|
| **1. Visibility of system status** | ⚠️ Needs Fix | Missing `loading.tsx` across admin routes; sidebar lacks unread lead count badges. |
| **2. Match between system & real world** | ⚠️ Needs Fix | Callbacks lack follow-up notes field; phone inputs lack live format feedback. |
| **3. User control and freedom** | ⚠️ Needs Fix | Multi-tab forms lack unsaved changes warnings; accidental appointment cancellation has no confirm. |
| **4. Consistency and standards** | ⚠️ Needs Fix | 6 routes use native browser `confirm()`; hardcoded `#0f5c68` teal clashes with primary tokens. |
| **5. Error prevention** | ⚠️ Needs Fix | SEO Structured Data textarea allows invalid JSON; appointments cancel on single click without prompt. |
| **6. Recognition rather than recall** | ⚠️ Needs Fix | Mobile header hides current section breadcrumbs and search trigger. |
| **7. Flexibility and efficiency of use** | ⚠️ Needs Fix | Appointments & Callbacks lack table sorting, pagination, and compact row density controls. |
| **8. Aesthetic and minimalist design** | ✅ Good | Overall typography, layout cards, and dark theme palette are modern and well-proportioned. |
| **9. Help users recognize & recover from errors** | ⚠️ Needs Fix | Missing `error.tsx` boundary leads to unhandled crashes instead of a 'Try Again' button. |
| **10. Help and documentation** | ✅ Good | Field tooltips and bilingual (English/Hindi) helper descriptions are consistently present. |

---

## 5. Recommended Rollout Roadmap

Surgical fixes ke liye step-by-step order:

1. **Sprint 1: Core Reliability & A11y (P0 & P1 Quick Wins)**
   - Create `app/admin/(dashboard)/loading.tsx` (Skeleton) & `app/admin/(dashboard)/error.tsx` (Retry boundary).
   - Fix `/admin/login` password button `tabIndex={-1}` & focus ring.
   - Add `aria-label` to all search inputs across all 8 admin routes.
   - Replace native `window.confirm()` with Shadcn `AlertDialog` across the 6 detected files.
   - Show page title and search icon in mobile admin topbar.

2. **Sprint 2: Operations Data Tables & User Control**
   - Implement Table Pagination, Sticky Header, and Column Sorting on `/admin/appointments`.
   - Add confirmation modal + reason dropdown when cancelling an appointment.
   - Add search bar and pagination on `/admin/callbacks`.
   - Wire `appointment-details-sheet.tsx` to appointments table for patient detail slideover.

3. **Sprint 3: Design System & Forms Guardrails**
   - Replace hardcoded `#0f5c68` and `slate` classes with theme tokens (`--primary`, `--card`).
   - Add unsaved changes detection (`isDirty`) to `site-config` and `navigation` tabs.
   - Add real-time JSON validation to SEO Structured Data editor.
   - Add Doctor Table/Card view mode switcher on `/admin/doctors`.
   - Add pending count badges to Admin Shell sidebar links.

---
*Report generated in strict adherence to `AI Agent se UI UX Improvements Dhundhne ki Guide.md`.*
