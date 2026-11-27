import { test, expect } from "@playwright/test";

test.describe("Cache Headers & Security", () => {
  test("Admin route responses have private/no-store Cache-Control header", async ({ page }) => {
    const res = await page.goto("/admin/login", { waitUntil: "domcontentloaded" });
    const cacheControl = res?.headers()["cache-control"] || "";
    // Next.js dynamic / protected admin responses must not be stored in shared public caches
    expect(cacheControl).toMatch(/no-store|private|no-cache/);
  });

  test("Admin API route responses do not leak into public cache", async ({ request }) => {
    const res = await request.get("/api/admin/auth/me");
    const cacheControl = res.headers()["cache-control"] || "";
    expect(cacheControl).toMatch(/no-store|private|no-cache/);
  });
});
