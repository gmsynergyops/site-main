# Next.js App ko AI se Test Karne ki Complete Guide

Public pages + Admin protected pages + API routes + Cache tags + Performance + Reliability

## 1. Big picture: AI se testing ka matlab kya hai

AI khud magic se app ko "test" nahi karta. AI teen kaam karta hai, aur final trust hamesha tumhara hota hai:

- **Generator**: test cases aur test code likhta hai.
- **Executor**: Playwright MCP ya Claude Code ke through browser chalata hai, app explore karta hai.
- **Analyst**: failed test ka trace, logs, Lighthouse report padhkar root cause batata hai.

**Golden rule:** AI ka likha test tab tak valid nahi hai jab tak tumne app ko jaan-bujhkar tod ke us test ko fail hote na dekha ho. Bahut baar AI weak assertion likhta hai jo hamesha pass ho jaata hai.

## 2. Tool stack

| Layer | Tool | Kis kaam ke liye |
| --- | --- | --- |
| Unit / Integration | Vitest + Testing Library | utils, components, server actions |
| API routes | Vitest (direct handler) + Playwright request | route handlers |
| E2E | Playwright | public aur admin flows |
| Mocking | MSW | external APIs (payment, email, CMS) |
| Performance | Lighthouse CI, k6, @next/bundle-analyzer | web vitals, load, bundle size |
| Accessibility | @axe-core/playwright | a11y violations |
| Visual | Playwright toHaveScreenshot | UI regression |
| AI | Claude Code, Playwright MCP | test generation, exploratory testing, triage |

**Sabse important rule:** hamesha production build par test karo: `next build && next start`. Dev mode (`next dev`) mein caching, ISR, streaming aur static rendering alag behave karte hain, isliye cache aur performance ke test dev mode par bekaar hain.

## 3. Recommended folder structure

```
tests/
  e2e/
    public/          # logged-out user ke flows
    admin/           # admin flows
    auth.setup.ts    # login once, storageState save
  api/               # route handler tests
  cache/             # tag / revalidate tests
  perf/              # k6 scripts, lighthouse config
  fixtures/          # seed data, helpers
playwright.config.ts
vitest.config.ts
lighthouserc.json
```

## 4. Public pages ki testing

Public pages ka main risk hai: SEO, speed, stale content, broken UI. Inka data sabke liye same hota hai, isliye ye tests stable aur fast hote hain.

### Checklist

- **Render**: status 200, h1 aur key content dikhe, console mein error/warning na ho, hydration mismatch na ho.
- **SEO**: title, meta description, canonical, Open Graph tags, JSON-LD, `robots.txt`, `sitemap.xml`.
- **Rendering mode**: page static hona chahiye ya dynamic? Build output (`next build` ka table) se match karo.
- **Navigation**: saare internal links valid, 404 page sahi, redirects (`next.config` ke redirects) sahi.
- **Images**: `next/image` use ho raha hai, alt text hai, layout shift nahi.
- **Forms**: contact/newsletter form ki validation, success aur error state, spam protection.
- **Responsive**: mobile (375px), tablet, desktop teeno viewport.
- **Accessibility**: axe scan, keyboard navigation, focus order.
- **Error states**: backend/CMS down ho to `error.tsx` aur fallback UI dikhe, white screen nahi.
- **Cross-browser**: Chromium, Firefox, WebKit.

### Example

```ts
// tests/e2e/public/home.spec.ts
import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test('home page renders without errors', async ({ page }) => {
  const errors: string[] = [];
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  page.on('pageerror', (e) => errors.push(e.message));

  const res = await page.goto('/');
  expect(res?.status()).toBe(200);
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await expect(page).toHaveTitle(/.+/);
  await expect(page.locator('link[rel=canonical]')).toHaveCount(1);
  expect(errors).toEqual([]);
});

test('home page has no a11y violations', async ({ page }) => {
  await page.goto('/');
  const results = await new AxeBuilder({ page }).analyze();
  expect(results.violations).toEqual([]);
});

test('unknown route shows 404', async ({ page }) => {
  const res = await page.goto('/this-page-does-not-exist');
  expect(res?.status()).toBe(404);
});
```

## 5. Admin protected pages ki testing

Admin ka main risk hai: security, data leak, permission bugs. Ye per-user dynamic data hota hai, isliye tests thode complex aur flaky hote hain.

### Checklist

- **Unauthenticated access**: `/admin` bina login ke open karo, `/login` par redirect hona chahiye (callbackUrl ke saath agar use karte ho).
- **Login**: sahi credentials, galat password, empty fields, rate limit / lockout.
- **Session reuse**: har test mein login mat karo, `storageState` use karo.
- **Role-based access**: admin, editor, normal user ko alag-alag pages aur actions ke liye test karo. Normal user ko 403 ya redirect milna chahiye.
- **Direct URL / deep link**: `/admin/users/123/edit` seedha open karo bina login ke.
- **Logout aur session expiry**: logout ke baad back button dabane par protected content na dikhe. Cookie delete karke refresh karo.
- **Middleware matcher coverage**: `/admin/*` ke saath `/api/admin/*` bhi covered hai ya nahi.
- **Defense in depth**: sirf middleware par bharosa mat karo. Server components, route handlers aur server actions ke andar bhi auth check hona chahiye. Middleware bypass ki vulnerabilities pehle aa chuki hain (jaise CVE-2025-29927), isliye test karo ki middleware skip hone par bhi API data na de.
- **IDOR**: user A, user B ke resource ID se uska data fetch ya edit na kar sake.
- **Cache leak**: admin responses par `Cache-Control: private, no-store` ho. CDN ya shared cache mein per-user data nahi jaana chahiye.
- **Search engines**: admin pages par `noindex`, aur `robots.txt` mein disallow.
- **Server Actions**: bina auth ke call karne par reject ho, aur invalid input par validation error mile.
- **Destructive actions**: delete par confirm dialog, aur sach mein delete hua ya nahi.

### Example: login once, reuse everywhere

```ts
// tests/e2e/auth.setup.ts
import { test as setup, expect } from '@playwright/test';

setup('admin login', async ({ page }) => {
  await page.goto('/login');
  await page.getByLabel('Email').fill(process.env.TEST_ADMIN_EMAIL!);
  await page.getByLabel('Password').fill(process.env.TEST_ADMIN_PASSWORD!);
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page).toHaveURL(/\/admin/);
  await page.context().storageState({ path: 'tests/.auth/admin.json' });
});
```

```ts
// playwright.config.ts (projects part)
projects: [
  { name: 'setup', testMatch: /auth\.setup\.ts/ },
  { name: 'public', testDir: 'tests/e2e/public', use: { ...devices['Desktop Chrome'] } },
  {
    name: 'admin',
    testDir: 'tests/e2e/admin',
    dependencies: ['setup'],
    use: { ...devices['Desktop Chrome'], storageState: 'tests/.auth/admin.json' },
  },
],
webServer: {
  command: 'npm run build && npm run start',
  url: 'http://localhost:3000',
  reuseExistingServer: !process.env.CI,
},
```

```ts
// tests/e2e/admin/access.spec.ts
import { test, expect } from '@playwright/test';

test.describe('logged-out user', () => {
  test.use({ storageState: { cookies: [], origins: [] } });

  test('admin page redirects to login', async ({ page }) => {
    await page.goto('/admin');
    await expect(page).toHaveURL(/\/login/);
  });

  test('admin API rejects without session', async ({ request }) => {
    const res = await request.get('/api/admin/users');
    expect([401, 403]).toContain(res.status());
  });
});

test('admin responses are not cacheable', async ({ page }) => {
  const res = await page.goto('/admin');
  expect(res?.headers()['cache-control']).toMatch(/no-store|private/);
});
```

## 6. Public vs Admin: reliability ka comparison

| Pehlu | Public pages | Admin pages |
| --- | --- | --- |
| Data | Sabke liye same, cacheable | Per-user, dynamic |
| Caching | Aggressive (ISR, CDN) | Shared cache bilkul nahi |
| Test flakiness | Kam (mostly stateless) | Zyada (session, state, data mutation) |
| Test data | Read-only, fixed seed | Create/update/delete, isolation chahiye |
| Main risk | SEO, speed, stale content | Security, data leak, permissions |
| Perf focus | LCP, TTFB, CLS | INP, table/form responsiveness, API latency |
| Parallel run | Safe | Har worker ka alag account/data ho to safe |
| Kab chalao | Har PR + production par synthetic check | Har PR; security checks nightly |

**Reliability ke rules dono ke liye:**

1. Public tests ko read-only rakho, kabhi data mutate mat karo.
2. Admin tests mein har test apna unique data banaye (random suffix) aur cleanup kare.
3. Admin tests ko public cache se alag verify karo: admin mein edit karo aur public page par change check karo (ye cache section mein hai).
4. Public aur admin ko alag Playwright projects banao taaki ek fail ho to dusra block na ho.

## 7. API routes ki testing

Do layers mein test karo:

1. **Direct handler test (fast)**: route handler ko import karke `Request` object se call karo. Server chalane ki zaroorat nahi.
2. **Black-box over HTTP (realistic)**: Playwright ka `request` fixture running server par. Middleware, headers aur cookies bhi test hote hain.

### Checklist

- Status codes: 200, 201, 400, 401, 403, 404, 405, 409, 422, 429, 500.
- Response schema: zod se validate karo (sirf status check kaafi nahi).
- Input validation: missing fields, galat types, bahut bada payload, malformed JSON.
- Auth: bina token, expired token, galat role.
- Method not allowed: GET route par POST karke dekho.
- Error shape consistent ho aur stack trace ya internal details leak na hon.
- Pagination, sorting, filtering ke edge cases (page=0, limit=100000).
- Idempotency: same POST do baar bhejne par duplicate record na bane (jahan zaroori ho).
- Rate limiting aur concurrency: 20 parallel requests par bhi data corrupt na ho.
- CORS aur security headers.
- External service fail ho (MSW se 500 return karao) to API graceful error de.

### Example

```ts
// tests/api/posts.test.ts
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { GET, POST } from '@/app/api/posts/route';

const PostSchema = z.object({ id: z.string(), title: z.string(), slug: z.string() });

describe('/api/posts', () => {
  it('GET returns valid list', async () => {
    const res = await GET(new Request('http://localhost/api/posts'));
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(z.array(PostSchema).safeParse(body.data).success).toBe(true);
  });

  it('POST rejects malformed JSON', async () => {
    const res = await POST(
      new Request('http://localhost/api/posts', { method: 'POST', body: '{bad json' })
    );
    expect(res.status).toBe(400);
  });

  it('POST rejects without auth', async () => {
    const res = await POST(
      new Request('http://localhost/api/posts', {
        method: 'POST',
        body: JSON.stringify({ title: 'x' }),
      })
    );
    expect([401, 403]).toContain(res.status);
  });
});
```

Note: agar handler `cookies()` ya `headers()` use karta hai to Vitest mein `next/headers` ko mock karna padega. Aise cases ke liye black-box Playwright request test zyada reliable hai.

## 8. Cache aur cache tags ki testing

Next.js mein caching ke kai layers hote hain, aur bugs aksar yahin chhupte hain:

- **Data Cache**: `fetch` ke results, `unstable_cache`, ya `'use cache'` ke saath `cacheTag`.
- **Full Route Cache**: static/ISR pages ka rendered output.
- **Router Cache**: browser mein client-side navigation ka cache.
- **CDN cache**: Vercel/Cloudflare jaisa edge layer.

**Version warning:** Next.js 14, 15 aur 16 mein caching defaults aur APIs alag hain (jaise `fetch` ka default, Router Cache ka stale time, `revalidateTag` ka signature, `updateTag`, `'use cache'`). Test likhne se pehle apne version ki official docs check karo, aur AI ko bhi apna exact version batao, warna wo purane ya naye API mix kar dega.

### Tag map banao (sabse zaroori step)

Ek table maintain karo: kaun sa mutation kaun se tags revalidate karta hai aur kaun se pages affect hote hain.

| Mutation | Tags / paths revalidate | Affected public pages |
| --- | --- | --- |
| Post publish/update | `posts:list`, `post:{id}` | `/blog`, `/blog/[slug]`, home |
| Category rename | `categories` | `/blog`, sidebar |
| Settings update | `site-settings` | har page ka header/footer |

AI ko ye table do aur bolo isse har row ke liye test likhe.

### Test scenarios

1. **Cold vs warm**: pehla request MISS, dusra HIT (ISR/static pages par `x-nextjs-cache` header dekho; Vercel par `x-vercel-cache`).
2. **Revalidation after mutation**: admin se content badlo, `revalidateTag` chale, agla public request naya content de.
3. **Tag isolation**: ek tag revalidate karne par doosre tag ka data na badle (over-invalidation ka bug).
4. **Under-invalidation**: mutation ke baad koi page purana content to nahi dikha raha? (sabse common bug)
5. **Time-based revalidate**: test environment mein chhota `revalidate` (jaise 2 sec) rakho, wait karke STALE se fresh hone ka flow dekho.
6. **Admin se public tak end-to-end**: admin mein title edit, phir public page par naya title.
7. **Per-user data cache mein na jaye**: do alag users se same dynamic route hit karo, data mix nahi hona chahiye.
8. **Revalidate endpoint ki security**: `/api/revalidate` bina secret ke 401 de.
9. **Router Cache**: client-side navigation karke back aao, stale data to nahi dikh raha (version ke hisaab se behavior alag).

### Example

```ts
// tests/cache/blog-revalidate.spec.ts
import { test, expect } from '@playwright/test';

test('admin edit public blog page par reflect hota hai', async ({ browser }) => {
  const adminCtx = await browser.newContext({ storageState: 'tests/.auth/admin.json' });
  const admin = await adminCtx.newPage();
  const publicCtx = await browser.newContext();
  const visitor = await publicCtx.newPage();

  const newTitle = `Cache Test ${Date.now()}`;

  // 1. warm the cache
  await visitor.goto('/blog/my-post');
  await visitor.reload();

  // 2. mutate from admin
  await admin.goto('/admin/posts/my-post/edit');
  await admin.getByLabel('Title').fill(newTitle);
  await admin.getByRole('button', { name: 'Save' }).click();
  await expect(admin.getByText('Saved')).toBeVisible();

  // 3. public page fresh content de (retry, kyunki revalidation async ho sakti hai)
  await expect(async () => {
    await visitor.reload();
    await expect(visitor.getByRole('heading', { level: 1 })).toHaveText(newTitle);
  }).toPass({ timeout: 10_000 });
});

test('revalidate endpoint secret ke bina reject karta hai', async ({ request }) => {
  const res = await request.post('/api/revalidate', { data: { tag: 'posts:list' } });
  expect(res.status()).toBe(401);
});
```

**Tip:** debugging ke liye test environment mein ek chhota logger rakho jo har cache MISS/HIT aur har `revalidateTag` call console mein print kare. AI ko ye logs dene se failure triage bahut tez ho jaata hai.

## 9. Performance testing

### Frontend (public pages ke liye sabse zaroori)

- **Core Web Vitals targets**: LCP < 2.5s, INP < 200ms, CLS < 0.1, plus TTFB aur TBT track karo.
- **Lighthouse CI**: production build par 3 se 5 run karo aur median lo (ek run noisy hota hai). Performance budget set karo taaki PR fail ho jab score gire.
- **Throttling**: mobile CPU slowdown aur 4G network par bhi check karo.
- **Bundle size**: `@next/bundle-analyzer` se per-route JS size dekho. Heavy libraries (charts, editors) ko `next/dynamic` se lazy load karo.
- **Images aur fonts**: `next/image` ka sizes/priority, `next/font` use, LCP image preload.
- **Server vs Client Components**: bina zaroorat `'use client'` bhar diya to bundle bada hoga, AI se audit karwao.

```json
// lighthouserc.json
{
  "ci": {
    "collect": {
      "url": ["http://localhost:3000/", "http://localhost:3000/blog"],
      "numberOfRuns": 3,
      "startServerCommand": "npm run start"
    },
    "assert": {
      "assertions": {
        "categories:performance": ["error", { "minScore": 0.9 }],
        "largest-contentful-paint": ["error", { "maxNumericValue": 2500 }],
        "cumulative-layout-shift": ["error", { "maxNumericValue": 0.1 }],
        "categories:seo": ["error", { "minScore": 0.95 }],
        "categories:accessibility": ["warn", { "minScore": 0.95 }]
      }
    }
  }
}
```

### Backend / load testing (k6)

Public page, public API aur admin API ko alag-alag load do. Admin par traffic kam hota hai, isliye wahan load kam, par queries heavy ho sakti hain.

```js
// tests/perf/load.js
import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
  stages: [
    { duration: '30s', target: 20 },
    { duration: '1m', target: 50 },
    { duration: '30s', target: 0 },
  ],
  thresholds: {
    http_req_failed: ['rate<0.01'],
    http_req_duration: ['p(95)<800'],
  },
};

export default function () {
  const res = http.get(`${__ENV.BASE_URL}/blog`);
  check(res, { 'status 200': (r) => r.status === 200 });
  sleep(1);
}
```

### Aur kya measure karo

- **Cache hit ratio**: load test ke dauran zyadatar requests HIT honi chahiye.
- **N+1 queries**: ek page load par DB queries ki ginti log karo, budget set karo.
- **Admin tables**: 10,000 rows ke saath pagination, search aur sort ki speed.
- **Spike aur soak test**: achanak traffic badhe, ya 30 minute lagatar chale to memory leak ya connection pool exhaust to nahi hota.
- **Cold start**: serverless par pehla request kitna slow hai.

## 10. Reliability: flaky tests aur failure testing

### Tests ko stable kaise rakho

- Seed DB deterministic rakho, har run se pehle reset (ya per-worker schema).
- `waitForTimeout` mat use karo. Web-first assertions use karo: `await expect(locator).toBeVisible()`.
- Locators mein `getByRole`, `getByLabel`, `data-testid` use karo, CSS class ya XPath nahi.
- External APIs ko MSW se mock karo, taaki third-party outage se tumhara test fail na ho.
- Time-based logic ke liye `page.clock` se fake time.
- CI mein `retries: 2`, par har retry hone wale test ko flaky track karo aur theek karo, usse chhupao mat.
- `trace: 'on-first-retry'`, `video: 'retain-on-failure'` on rakho.
- Har test independent ho, kisi doosre test ke order par depend na kare.

### App ki reliability test karo (failure injection)

- API 500 return kare to `error.tsx` dikhe.
- Slow API ho to `loading.tsx` / Suspense fallback dikhe.
- Network offline ho jaye to form submit par proper message.
- Invalid dynamic route (`/blog/abc-not-exist`) par `notFound()` chale, 404 mile.
- DB ya CMS down ho to public page cached version serve kare (agar design aisa hai).
- Double click par form do baar submit na ho.
- Server Action fail ho to UI optimistic update rollback kare.

## 11. Baaki sab kuchh jo cover karna chahiye

- **Security headers**: CSP, X-Frame-Options, HSTS, Referrer-Policy.
- **Secrets leak**: `NEXT_PUBLIC_` ke saath koi private key to expose nahi ho rahi. Built JS bundle mein secret string grep karo.
- **XSS aur injection**: inputs mein `<script>` aur SQL payload daalo.
- **File upload**: size limit, file type check, malware/extension tricks.
- **Dependency audit**: `npm audit` aur outdated packages.
- **Visual regression**: key pages ke screenshots compare karo (mobile aur desktop).
- **Accessibility**: keyboard-only navigation, screen reader labels, color contrast.
- **SEO**: sitemap mein sab public URLs, admin URLs nahi; structured data valid.
- **Redirects aur rewrites**: `next.config` ke har rule ka test.
- **Middleware**: matcher, redirects, headers, locale detection.
- **i18n**: agar multiple languages hain to har locale ka route aur fallback.
- **Environment config**: staging aur production env vars sahi, missing env par app clear error de.
- **Build checks**: `tsc --noEmit`, `eslint`, `next build` fail na ho.
- **Cross-browser aur mobile**: Chromium, Firefox, WebKit, plus ek real phone par manual check.
- **Production synthetic monitoring**: deploy ke baad 5 critical pages aur 2 API ko har 5 minute check karo.

## 12. AI ke saath workflow (step by step)

### Step 1: AI ko context do

AI ko ye sab batao, warna wo andaza lagayega:

- Next.js version aur App Router/Pages Router
- Route list (public aur admin alag)
- Auth system (NextAuth, Clerk, custom JWT) aur roles
- Cache tag map (section 8 ki table)
- Test accounts ki info (credentials `.env.test` mein, kabhi prod credentials nahi)

### Step 2: Test generation prompt (copy-paste)

```
Main ek Next.js [VERSION] App Router project test kar raha hoon.
Stack: Playwright, Vitest, MSW. Auth: [AUTH SYSTEM].

Neeche mere routes, roles aur cache tag map hai: [PASTE KARO].

Public pages ke liye Playwright tests likho jo cover karein:
render, SEO tags, 404, forms, a11y (axe), mobile viewport.

Rules:
- sirf getByRole / getByLabel / data-testid use karo
- waitForTimeout bilkul nahi
- har test independent ho
- har assertion meaningful ho, weak assertions (jaise sirf page load hua) nahi
- complete file do, partial snippet nahi
```

```
Ab admin protected pages ke liye tests likho:
unauthenticated redirect, role-based access, IDOR check,
Cache-Control headers, logout ke baad access, aur
/api/admin/* ka bina session reject hona.
storageState approach use karo.
```

### Step 3: Exploratory testing (Playwright MCP)

AI ko Playwright MCP se real browser dekar bolo:

```
Ye app http://localhost:3000 par chal raha hai (production build).
Public site ko ek naye user ki tarah explore karo.
Broken links, console errors, layout problems, confusing UX, aur
slow lagne wali jagah dhundho. Har bug ke steps to reproduce,
expected aur actual result likho.
```

### Step 4: Failure triage prompt

```
Ye test fail hua. Neeche error, trace ka summary aur related code hai.
Batao: (1) root cause test ka hai ya app ka, (2) minimal fix,
(3) agar flaky hai to kyun. Andaza mat lagao, jo evidence nahi hai
uske liye clearly bolo ki evidence nahi hai.
```

### Step 5: Test review prompt (AI ke likhe tests ka audit)

```
Ye tests review karo. Har test ke liye batao: app mein kaunsa bug
daalne par ye test fail hoga? Jo test kisi bhi bug par fail nahi hoga
uska naam batao aur use mazboot karo.
```

### AI ki aam galtiyan jo tumhe pakadni hain

- **Hallucinated selectors**: jo button ya label app mein hai hi nahi.
- **False pass**: weak assertions, ya galti se `.catch(() => {})` laga dena.
- **Over-mocking**: itna mock ki real code test hi nahi hua.
- **Dev mode par test**: cache aur perf ke result galat.
- **Purane APIs**: tumhare Next.js version se match na karne wale caching APIs.
- **Hardcoded waits** aur order-dependent tests.
- **Secrets**: AI ko kabhi production credentials ya real user data mat do. Sirf test accounts.

## 13. CI pipeline (GitHub Actions)

```yaml
name: tests
on: [pull_request]

jobs:
  quality:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: 22, cache: npm }
      - run: npm ci
      - run: npx tsc --noEmit
      - run: npm run lint
      - run: npx vitest run

  e2e:
    runs-on: ubuntu-latest
    needs: quality
    env:
      TEST_ADMIN_EMAIL: ${{ secrets.TEST_ADMIN_EMAIL }}
      TEST_ADMIN_PASSWORD: ${{ secrets.TEST_ADMIN_PASSWORD }}
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: 22, cache: npm }
      - run: npm ci
      - run: npx playwright install --with-deps
      - run: npm run build
      - run: npx playwright test
      - uses: actions/upload-artifact@v4
        if: always()
        with:
          name: playwright-report
          path: playwright-report/

  perf:
    runs-on: ubuntu-latest
    needs: quality
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: 22, cache: npm }
      - run: npm ci && npm run build
      - run: npx @lhci/cli autorun
```

Nightly job mein k6 load test, full cross-browser run aur dependency audit chalao.

## 14. Final checklist

**Setup**

- [ ] Tests production build par chalte hain
- [ ] Public aur admin alag Playwright projects hain
- [ ] Test DB seed aur reset ka system hai
- [ ] Test accounts alag hain, prod credentials kahin nahi

**Public**

- [ ] Render, SEO, 404, forms, a11y, responsive
- [ ] Lighthouse budgets CI mein enforce
- [ ] Visual regression key pages par

**Admin**

- [ ] Redirect, roles, IDOR, logout, session expiry
- [ ] API aur server actions par auth (sirf middleware nahi)
- [ ] `no-store` headers aur `noindex`

**API**

- [ ] Status codes, schema, validation, auth, error shape
- [ ] Rate limit aur concurrency

**Cache**

- [ ] Tag map documented
- [ ] HIT/MISS, revalidation, tag isolation, under-invalidation
- [ ] Admin se public tak end-to-end freshness
- [ ] Revalidate endpoint secured

**Performance**

- [ ] Web Vitals budgets, bundle size budget
- [ ] k6 load, spike aur soak
- [ ] DB query count aur cache hit ratio

**Reliability**

- [ ] Flaky tests tracked
- [ ] Failure injection (500, slow, offline, 404)
- [ ] Production synthetic monitoring

**AI**

- [ ] AI ke tests ko mutation check se verify kiya
- [ ] Version aur context AI ko diya
- [ ] Har AI-generated test ko tumne khud review kiya

**Suggested order of rollout:** pehle public E2E + API tests, phir admin auth flows, phir cache tests, phir performance budgets, aur last mein security aur nightly load tests. Ek saath sab mat karo, har phase ke baad CI green rakho.
