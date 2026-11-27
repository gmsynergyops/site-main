import { test, expect } from "@playwright/test";

test.describe("Public Pages Tests", () => {
  const routes = [
    { path: "/en", name: "Homepage (English)" },
    { path: "/hi", name: "Homepage (Hindi)" },
    { path: "/en/the-synergy-story", name: "The Synergy Story" },
    { path: "/en/book-appointment", name: "Book Appointment" },
    { path: "/en/contact", name: "Contact & Helplines" },
    { path: "/en/careers", name: "Careers" },
    { path: "/en/media-center", name: "Media Center" },
    { path: "/en/privacy-policy", name: "Privacy Policy" },
  ];

  for (const route of routes) {
    test(`${route.name} (${route.path}) renders successfully with key elements`, async ({ page }) => {
      const pageErrors: string[] = [];
      page.on("pageerror", (err) => {
        // Collect fatal uncaught JS exceptions
        pageErrors.push(err.message);
      });

      const res = await page.goto(route.path, { waitUntil: "domcontentloaded" });
      expect(res?.status()).toBe(200);

      // Verify page has non-empty title
      await expect(page).toHaveTitle(/.+/);

      // Verify canonical link tag exists
      const canonical = page.locator("link[rel='canonical']");
      await expect(canonical).toHaveCount(1);

      // Verify at least one h1 is present on the page
      const h1 = page.locator("h1").first();
      await expect(h1).toBeAttached();

      // Ensure no uncaught fatal runtime crashes
      expect(pageErrors).toEqual([]);
    });
  }

  test("Unknown public route displays 404 page", async ({ page }) => {
    const res = await page.goto("/en/non-existent-sample-page-xyz-404");
    expect(res?.status()).toBe(404);
  });

  test("Mobile viewport (375px) renders public homepage correctly", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    const res = await page.goto("/en", { waitUntil: "domcontentloaded" });
    expect(res?.status()).toBe(200);

    // Hospital logo should be visible in the mobile navigation
    const logo = page.locator("img[src*='LOGO']:visible").first();
    await expect(logo).toBeVisible();
  });
});
