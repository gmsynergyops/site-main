import { test, expect } from "@playwright/test";

test.describe("Admin Protected Pages & Security Tests", () => {
  test.describe("Unauthenticated user access", () => {
    test.use({ storageState: { cookies: [], origins: [] } });

    test("/admin redirects unauthenticated user to login", async ({ page }) => {
      await page.goto("/admin", { waitUntil: "domcontentloaded" });
      // Should redirect to /admin/login
      await expect(page).toHaveURL(/\/admin\/login/);
    });

    test("/admin/appointments redirects unauthenticated user to login", async ({ page }) => {
      await page.goto("/admin/appointments", { waitUntil: "domcontentloaded" });
      await expect(page).toHaveURL(/\/admin\/login/);
    });

    test("/admin/users redirects unauthenticated user to login", async ({ page }) => {
      await page.goto("/admin/users", { waitUntil: "domcontentloaded" });
      await expect(page).toHaveURL(/\/admin\/login/);
    });

    test("Admin API /api/admin/users rejects unauthenticated request with 401", async ({ request }) => {
      const res = await request.get("/api/admin/users");
      expect([401, 403]).toContain(res.status());
      const data = await res.json();
      expect(data.error).toBeDefined();
    });

    test("Admin API /api/admin/appointments rejects unauthenticated request with 401", async ({ request }) => {
      const res = await request.get("/api/admin/appointments");
      expect([401, 403]).toContain(res.status());
      const data = await res.json();
      expect(data.error).toBeDefined();
    });

    test("Admin API /api/admin/site-config rejects unauthenticated request with 401", async ({ request }) => {
      const res = await request.get("/api/admin/site-config");
      expect([401, 403]).toContain(res.status());
    });
  });

  test.describe("Admin Login Interaction", () => {
    test("Login page renders email and password fields", async ({ page }) => {
      await page.goto("/admin/login", { waitUntil: "domcontentloaded" });
      await expect(page.locator("input[type='email'], input[name='email']")).toBeVisible();
      await expect(page.locator("input[type='password'], input[name='password']")).toBeVisible();
      await expect(page.getByRole("button", { name: /sign in|log in/i })).toBeVisible();
    });

    test("Submitting invalid credentials displays an error alert/toast", async ({ page }) => {
      await page.goto("/admin/login");
      const emailInput = page.locator("input[type='email'], input[name='email']").first();
      const passwordInput = page.locator("input[type='password'], input[name='password']").first();
      const submitBtn = page.getByRole("button", { name: /sign in|log in/i });

      await emailInput.fill("invalid-admin@synergy.com");
      await passwordInput.fill("IncorrectPassword123!");
      await submitBtn.click();

      // Check for error indicator (toast or text error)
      await expect(
        page.locator("[data-sonner-toast], [role='alert'], .text-destructive, .text-red-500").first()
      ).toBeVisible({ timeout: 10_000 });
    });
  });
});
