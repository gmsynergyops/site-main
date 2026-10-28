import { test, expect } from "@playwright/test";

test.describe("Public Comprehensive Routes Audit Across Viewports", () => {
  const routes = [
    { path: "/en", name: "Homepage EN" },
    { path: "/hi", name: "Homepage HI" },
    { path: "/en/services/surgical-oncology", name: "Surgical Oncology EN" },
    { path: "/en/services/medical-oncology", name: "Medical Oncology EN" },
    { path: "/en/services/radiation-oncology", name: "Radiation Oncology EN" },
    { path: "/hi/services/surgical-oncology", name: "Surgical Oncology HI" },
    { path: "/en/leadership/Dr-Alok-Tiwari", name: "Leader Dr Alok Tiwari" },
    { path: "/en/the-synergy-story", name: "The Synergy Story" },
    { path: "/en/media-center", name: "Media Center" },
    { path: "/en/careers", name: "Careers" },
    { path: "/en/contact", name: "Contact & Helplines" },
    { path: "/en/book-appointment", name: "Book Appointment" },
  ];

  const viewports = [
    { name: "Mobile", width: 375, height: 812 },
    { name: "Tablet", width: 768, height: 1024 },
    { name: "Desktop", width: 1440, height: 900 },
  ];

  for (const vp of viewports) {
    test.describe(`${vp.name} Viewport (${vp.width}x${vp.height})`, () => {
      test.use({ viewport: { width: vp.width, height: vp.height } });

      for (const route of routes) {
        test(`${route.name} (${route.path}) loads without crash or uncaught exceptions`, async ({ page }) => {
          const pageErrors: string[] = [];
          page.on("pageerror", (err) => {
            pageErrors.push(err.message);
          });

          const res = await page.goto(route.path, { waitUntil: "domcontentloaded" });
          expect(res?.status(), `Expected HTTP 200 for ${route.path}`).toBe(200);

          // Verify page has non-empty title
          await expect(page).toHaveTitle(/.+/);

          // Check that no fatal uncaught errors occurred
          expect(pageErrors, `Page errors encountered on ${route.path}: ${pageErrors.join("; ")}`).toEqual([]);
        });
      }
    });
  }
});
