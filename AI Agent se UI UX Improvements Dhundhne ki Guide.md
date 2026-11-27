# AI Agent se UI/UX Improvements Dhundhne ki Guide

Running project repo mein evidence-based UI/UX audit: kaise karwao, kya check karwao, report kaise lo, aur fix kaise verify karo

## 1. Big picture

AI agent ko sirf "UI better banao" bolne se generic aur subjective suggestions milte hain ("colors aur modern karo"). Achha audit tab aata hai jab agent ke paas **do tarah ka evidence** ho:

- **Runtime evidence**: running app ka real browser (Playwright MCP ya script) se screenshots, DOM, console errors, axe results, Lighthouse numbers.
- **Code evidence**: repo mein exact file aur line jahan problem hai (hardcoded color, missing label, missing loading state).

Har finding mein dono hone chahiye: *kya dikh raha hai* (screenshot) aur *kahan fix karna hai* (file:line). Jo finding evidence ke bina hai, use report mat maano.

**Golden rules:**

1. Agent pehle **sirf audit** kare, code change nahi. Fix tumhari approval ke baad.
2. Har finding reproduce hone layak ho (page, viewport, steps).
3. Subjective cheez (brand feel, "sundar" lagna) final decision tumhara hai. AI sirf objective problems pakadta hai.
4. Pehle automated tools (axe, Lighthouse) chalao, phir AI ko unke results ke upar reasoning karne do.

## 2. Setup: agent ko kya do

| Cheez | Kyun zaroori hai |
| --- | --- |
| Running app (production build best: `next build && next start`, ya jo bhi stack ho) | Dev mode ke overlays aur slow behavior se false findings aate hain |
| Browser control (Playwright MCP ya Playwright script) | Screenshots, clicks, viewport change, DOM inspect |
| Repo access (read-only pehle) | Root cause aur file:line dhundhne ke liye |
| Design tokens / Tailwind config / theme file | Agent ko pata ho ki "sahi" kya hai (colors, spacing scale, fonts) |
| Route list aur user roles | Poora coverage, koi page chhoot na jaye |
| Test accounts (admin, normal user) | Protected pages dekhne ke liye. Production credentials kabhi nahi |
| Output folder `audit/` | Screenshots, findings.json aur report.md yahin jaye |

**Folder structure:**

```
audit/
  screenshots/
    home/{mobile,tablet,desktop}.png
    admin-dashboard/{mobile,tablet,desktop}.png
  axe/            # a11y json per page
  lighthouse/     # lighthouse json per page
  findings.json   # structured issues
  report.md       # human-readable prioritized report
```

## 3. Audit ke phases

### Phase 0: Context gathering

Agent pehle project samjhe, phir audit kare:

- Stack (framework, styling system, component library, version).
- Design system kahan hai (tokens, `tailwind.config`, `globals.css`, shared `components/ui`).
- Saare routes ki list (file-based routing se auto nikalo) aur kaun public hai, kaun protected.
- Target users aur unke main tasks (jaise: visitor contact form bhare, admin post publish kare).
- Brand constraints (jo cheezein badalni nahi hain: logo, primary color, fonts).

### Phase 1: Static repo scan (code evidence)

Bina app chalaye bhi bahut kuch pakda ja sakta hai. Agent ko ye patterns search karwao (ripgrep):

```bash
# Hardcoded colors (design tokens bypass)
rg -n '#[0-9a-fA-F]{3,8}' src --glob '*.{tsx,jsx,css}'

# Tailwind arbitrary values (spacing/typography scale ki consistency toot rahi)
rg -nF 'w-[' src
rg -nF 'h-[' src
rg -nF 'text-[' src

# Focus outline hata di par replacement nahi
rg -n 'outline-none' src

# Clickable div (keyboard aur screen reader ke liye bekaar)
rg -nF '<div onClick' src

# Images bina alt
rg -n '<img' src

# Placeholder ko label ki tarah use
rg -n 'placeholder=' src

# Native alert/confirm
rg -n 'alert\(|confirm\(' src

# Button bina type (form mein accidental submit)
rg -n '<button' src

# Loading / error / empty states ki files
find src/app -name 'loading.tsx' -o -name 'error.tsx' -o -name 'not-found.tsx'

# Z-index wars
rg -n 'z-\[|zIndex' src
```

Agent in matches se **candidates** banaye, aur har candidate ko runtime mein verify kare. Sirf grep match ka matlab bug nahi hota.

### Phase 2: Runtime crawl (screenshots + automated checks)

Har route ko 3 viewports par kholo: **mobile 375x812, tablet 768x1024, desktop 1440x900**. Har page par ye save karo: screenshot, console errors, axe violations, horizontal overflow, touch target sizes.

```ts
// audit/crawl.ts  (npx tsx audit/crawl.ts)
import { chromium } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import fs from 'node:fs';

const BASE = process.env.BASE_URL ?? 'http://localhost:3000';
const routes = ['/', '/blog', '/contact']; // agent route list yahan bhare
const viewports = {
  mobile: { width: 375, height: 812 },
  tablet: { width: 768, height: 1024 },
  desktop: { width: 1440, height: 900 },
};

const browser = await chromium.launch();
const results: any[] = [];

for (const route of routes) {
  for (const [vpName, vp] of Object.entries(viewports)) {
    const ctx = await browser.newContext({ viewport: vp });
    const page = await ctx.newPage();
    const consoleErrors: string[] = [];
    page.on('console', (m) => m.type() === 'error' && consoleErrors.push(m.text()));

    await page.goto(BASE + route, { waitUntil: 'networkidle' });
    const slug = route === '/' ? 'home' : route.slice(1).replace(/\//g, '-');
    fs.mkdirSync(`audit/screenshots/${slug}`, { recursive: true });
    await page.screenshot({ path: `audit/screenshots/${slug}/${vpName}.png`, fullPage: true });

    const axe = await new AxeBuilder({ page }).analyze();

    const dom = await page.evaluate(() => {
      const overflowX = document.documentElement.scrollWidth > window.innerWidth;
      const smallTargets = [...document.querySelectorAll('a, button, input, select, textarea')]
        .map((el) => ({ el, r: el.getBoundingClientRect() }))
        .filter(({ r }) => r.width > 0 && (r.width < 44 || r.height < 44))
        .slice(0, 30)
        .map(({ el, r }) => ({
          tag: el.tagName,
          text: (el.textContent || '').trim().slice(0, 40),
          w: Math.round(r.width),
          h: Math.round(r.height),
        }));
      const noAlt = [...document.querySelectorAll('img:not([alt])')].length;
      return { overflowX, smallTargets, noAlt };
    });

    results.push({
      route,
      viewport: vpName,
      consoleErrors,
      axeViolations: axe.violations.map((v) => ({
        id: v.id,
        impact: v.impact,
        help: v.help,
        nodes: v.nodes.length,
        sample: v.nodes[0]?.target,
      })),
      ...dom,
    });
    await ctx.close();
  }
}

fs.writeFileSync('audit/raw-results.json', JSON.stringify(results, null, 2));
await browser.close();
```

Admin pages ke liye `storageState` ke saath context banao (pichli testing guide wali auth setup file reuse ho sakti hai).

### Phase 3: Task-based flow testing

Page-by-page dekhne se flow ki dikkatein nahi milti. Agent ko **user tasks** do aur wo browser mein ye karke dekhe:

- Public: homepage se contact form bharke submit karna, blog search karna, mobile par menu kholkar page badalna.
- Admin: login karna, naya post banana, edit karke save karna, delete karna, table mein search aur filter lagana.

Har task par ye note karwao: kitne clicks lage, kahan confusion hua, kahan feedback nahi mila (button dabaya par kuch hua ya nahi), error aane par recovery ka rasta tha ya nahi.

### Phase 4: Heuristic evaluation

Nielsen ki 10 heuristics ko checklist banao aur agent har page ko inse score kare: system status ki visibility, real-world se match, user control aur undo, consistency, error prevention, recall vs recognition, flexibility, minimal design, error recovery, help aur documentation.

### Phase 5: Prioritization

Har finding ko **Impact x Effort** se rank karo.

| Severity | Matlab | Example |
| --- | --- | --- |
| P0 | Task block ya accessibility blocker | Mobile par submit button screen se bahar, form label missing |
| P1 | Bada friction, bahut users affect | Loading state nahi, error message unclear |
| P2 | Consistency aur polish | Alag-alag button radius, spacing scale toot rahi |
| P3 | Nice to have | Micro-animation, hover polish |

Quick wins (high impact, low effort) pehle, phir bade redesign tasks.

## 4. Kya-kya check karwana hai (category wise)

### Visual hierarchy aur layout

- Page par ek clear primary action (CTA) hai? Do-teen competing CTAs to nahi?
- Heading levels logical (h1 ek, phir h2, h3)?
- Whitespace consistent? Cheezein cramped ya bahut door to nahi?
- Above-the-fold mein value proposition samajh aata hai?

### Typography

- Body text mobile par 16px se kam to nahi? Line length 45 se 75 characters ke beech?
- Font weights aur sizes ka limited, consistent scale?
- Long words ya text overflow aur truncation theek?

### Color aur contrast

- Text contrast WCAG AA (normal text 4.5:1, bada text 3:1).
- Sirf color se meaning to nahi (error sirf laal rang se)?
- Brand tokens ke bahar hardcoded colors.
- Dark mode ho to har page par check.

### Responsive

- Horizontal scroll nahi aana chahiye.
- Touch targets kam se kam 44x44px (WCAG 2.2 ke minimum 24px ke upar mobile best practice).
- Tables mobile par usable (scroll container ya card layout).
- Images aur video proper scale ho rahe hain, layout shift nahi.

### Navigation aur information architecture

- Current page highlighted hai? Breadcrumbs jahan zaroori?
- Mobile menu keyboard aur screen reader se chalta hai?
- Footer mein zaroori links, 404 page se wapas jaane ka rasta.
- Admin sidebar mein grouping aur labels samajh aate hain?

### Forms

- Har input ka visible label (placeholder label ka substitute nahi).
- Sahi `type`, `autocomplete`, `inputmode` (email, tel, number).
- Inline validation, error message field ke paas, aur kya galat hai plus kaise theek kare.
- Submit ke dauran button disabled aur spinner, double submit nahi.
- Success feedback clear. Required fields marked.
- Long forms mein progress ya sections.

### UI states (sabse aam missing cheez)

- **Loading**: skeleton ya spinner, layout jump nahi.
- **Empty**: khali list par helpful message aur next action.
- **Error**: retry option, technical jargon nahi.
- **Success**: toast ya inline confirmation.
- **Disabled** aur **hover/focus/active** states.
- **Offline** aur **slow network** par behavior.

### Microcopy

- Button labels action batayein ("Save changes", "Submit" nahi jab context chahiye).
- Error aur empty state ki language insaani aur helpful.
- Destructive actions par confirm dialog jisme exact consequence likha ho.
- Consistent tone aur terminology (ek jagah "Delete", dusri jagah "Remove" nahi).

### Accessibility

- axe violations zero (critical aur serious pehle).
- Keyboard se poora flow chale. Tab order logical, focus ring visible.
- Modal mein focus trap aur Esc se band.
- ARIA sirf jahan zaroori, galat ARIA bina ARIA se bura hota hai.
- `prefers-reduced-motion` respect.
- Skip-to-content link.

### Perceived performance

- LCP image priority. Fonts ka flash (FOIT/FOUT).
- Layout shift (CLS) kahan ho raha hai.
- Heavy components ka lazy load, aur interaction par lag (INP).

### Consistency (design system)

- Buttons, inputs, cards ke radius, shadow, padding sab jagah same?
- Ek hi component ke multiple copies to nahi bane hue?
- Icons ek hi library aur consistent size ke?

### Public site ke liye extra

- CTA clarity aur placement, trust signals (testimonials, logos, contact info).
- Social share preview (OG image), favicon, page titles meaningful.
- Mobile par click-to-call, sticky CTA jahan sahi ho.

### Admin panel ke liye extra

- Tables: sorting, filtering, pagination, sticky header, bulk actions, row density.
- Destructive actions ka undo ya confirm, audit trail.
- Unsaved changes warning, autosave indicator.
- Keyboard shortcuts aur fast navigation power users ke liye.
- Dashboard par sabse zaroori numbers pehle, chart par labels aur units.

## 5. Findings ka structured format

Agent ko free-form likhne se roko. Har finding ek fixed JSON object mein:

```json
{
  "id": "UX-014",
  "title": "Contact form submit button mobile par keyboard ke peeche chhup jata hai",
  "category": "forms",
  "severity": "P1",
  "page": "/contact",
  "viewport": "mobile",
  "audience": "public",
  "evidence": {
    "screenshot": "audit/screenshots/contact/mobile.png",
    "selector": "form button[type=submit]",
    "code": "src/app/contact/ContactForm.tsx:58"
  },
  "problem": "Fixed bottom bar mobile keyboard khulne par button ko dhak deta hai.",
  "why_it_matters": "Users form submit nahi kar pate, conversion drop. Heuristic: user control aur error prevention.",
  "suggested_fix": "Fixed positioning hatao ya keyboard-safe layout use karo, button form ke flow ke andar rakho.",
  "effort": "S",
  "confidence": "high",
  "how_to_verify": "375px viewport par input focus karke dekho ki button visible hai."
}
```

`confidence` field zaroori hai. Jo cheez agent ne sirf screenshot se andaza lagayi hai (low confidence), use alag section mein rakho aur tum manually verify karo.

## 6. Copy-paste prompts

### Master prompt (audit mode, read-only)

```
Tum ek senior UI/UX auditor ho. Project: [NAAM], stack: [STACK + VERSION].
App http://localhost:3000 par production build mein chal raha hai.
Test accounts .env.test mein hain: admin aur normal user.

Kaam: poore app ka evidence-based UI/UX audit karo. Abhi koi code
change nahi karna. Sirf read aur report.

Process:
1. Repo padhke design system (tokens, shared components) aur saare routes ki list banao.
2. Static scan chalao (hardcoded colors, arbitrary values, missing alt/labels,
   outline-none, clickable divs, missing loading/error/empty states).
3. Browser se har route ko mobile 375, tablet 768 aur desktop 1440 par kholo,
   screenshots lo, axe aur console errors check karo.
4. 3 se 5 main user tasks (public aur admin) end-to-end chalao aur friction note karo.
5. Nielsen heuristics se evaluate karo.

Rules:
- Har finding mein screenshot path, selector aur file:line zaroori.
- Jo cheez tum reproduce nahi kar paye use confidence low mark karo.
- Subjective taste ko finding mat banao jab tak objective reason na ho.
- Brand colors, logo aur fonts badalne ke suggestions mat do.
- Output: audit/findings.json (diye gaye schema mein) aur audit/report.md
  (severity ke hisaab se sorted, top 10 quick wins alag).
```

### Page-specific prompt

```
/contact page ko mobile aur desktop par audit karo. Form ka poora flow dekho:
empty submit, galat email, slow network (3G throttle), success aur error state.
Har problem ka evidence do aur batao kaun si file mein fix hoga.
```

### Repo-only prompt (bina app chalaye)

```
src/ folder scan karo aur batao: kaun se components design tokens bypass karte
hain, kahan accessibility attributes missing hain, kaun se routes mein
loading.tsx, error.tsx ya empty state nahi hai. Har item ke saath file:line do.
```

### Fix prompt (approval ke baad)

```
UX-014, UX-021 aur UX-033 fix karo (maine approve kiye hain).
Rules:
- naya branch banao, har finding ka alag commit
- sirf utna badlo jitna zaroori hai, design system ko rewrite mat karo
- fix se pehle aur baad ke screenshots audit/after/ mein save karo
- existing tests chalao, aur jahan relevant ho naya test ya a11y assertion jodo
- end mein batao kya badla aur kya verify kiya
```

### Verification prompt

```
Audit dubara chalao (same routes, same viewports). Pehle ke findings.json se
compare karke batao: kaun se issues resolve hue, kaun se bache, aur kya fix se
nayi regression aayi (screenshots ke diff ke saath).
```

## 7. Fix aur verify loop

1. **Audit** (read-only) se `findings.json` aur `report.md` lo.
2. **Tum review karo**: false positives hatao, severity theek karo, jo accept karne hain unke ID chuno.
3. **Branch banakar fix** karwao, ek finding ek commit.
4. **Before/after screenshots** aur visual diff dekho.
5. **Automated checks** dobara: axe, Lighthouse, Playwright tests.
6. **Re-audit** karwao aur compare karo.
7. Regression se bachne ke liye har fix ke saath ek chhota test jodo (jaise axe assertion ya viewport par overflow check).

**Metrics jo track karo (har audit ke baad):** axe violations count, Lighthouse accessibility aur performance score, horizontal overflow wale pages, small touch targets ki ginti, loading/error/empty states ka coverage, hardcoded colors ki ginti.

## 8. AI ki limitations aur guardrails

**AI kahan kamzor hai:**

- Pixel-precise measurement (screenshot se 3px ka farq pakadna). Iske liye DOM aur computed styles use karwao.
- Brand feel, emotional design aur taste. Ye tumhara call hai.
- Animations aur transitions screenshot mein nahi dikhte. Video ya step-wise captures chahiye.
- Hover, focus aur dynamic states tab tak nahi dikhte jab tak agent unhe trigger na kare.
- Overconfidence: bina dekhe "yahan problem hai" bol dena.

**Guardrails:**

- Audit mode aur fix mode alag rakho. Audit mein repo read-only.
- Production site par audit mat chalao. Staging ya local build par.
- Real user data ya production credentials kabhi nahi.
- Ek baar mein bahut saare fixes mat karwao, chhote PRs review karna aasan hai.
- Har finding ko tum khud kam se kam ek baar reproduce karo, khaskar P0 aur P1.
- Design system ya brand ko agent ke bharose rewrite mat karo.
- Agent ko findings ki sankhya ke liye target mat do ("kam se kam 50 issues dhundo"), warna wo bekaar issues bana dega.

## 9. Tools jo agent ke saath combine karo

| Tool | Kya pakadta hai |
| --- | --- |
| axe-core / @axe-core/playwright | Accessibility violations |
| Lighthouse (CI) | Performance, a11y, SEO, best practices |
| Playwright screenshots (`toHaveScreenshot`) | Visual regression |
| eslint-plugin-jsx-a11y | Code level a11y mistakes |
| Stylelint / Tailwind lint rules | Design token violations |
| Storybook + test-runner | Component states ek jagah |
| Web Vitals (PerformanceObserver) | LCP, CLS, INP |
| Chrome DevTools throttling | Slow network aur CPU par behavior |
| Real device testing | Touch, keyboard, safe areas jo emulator miss karta hai |

## 10. Final checklist

**Audit se pehle**

- [ ] App production build par chal raha hai
- [ ] Routes ki list aur user roles agent ko di
- [ ] Design tokens aur brand constraints bataye
- [ ] Test accounts ready, production data nahi

**Audit ke dauran**

- [ ] Static repo scan hua
- [ ] Har route 3 viewports par screenshot hua
- [ ] axe aur Lighthouse results saved
- [ ] 3 se 5 main user tasks end-to-end chale
- [ ] Loading, empty, error aur success states check hue
- [ ] Keyboard navigation aur focus visibility check hui

**Report**

- [ ] Har finding mein evidence (screenshot, selector, file:line)
- [ ] Severity aur effort diya
- [ ] Low confidence findings alag
- [ ] Top 10 quick wins list

**Fix aur verify**

- [ ] Tumne findings review aur approve ki
- [ ] Alag branch, chhote commits
- [ ] Before/after screenshots
- [ ] Re-audit aur metrics comparison
- [ ] Regression ke liye test jode

**Rollout order suggestion:** pehle P0 accessibility aur mobile layout bugs, phir missing UI states (loading, empty, error), phir forms aur microcopy, phir design system consistency, aur last mein polish aur animations.
