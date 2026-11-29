import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test("home page navigation and verification section are usable", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: /Every job offer/i })).toBeVisible();
  await page.getByRole("link", { name: "Verify an offer" }).first().click();
  await expect(page.getByRole("heading", { name: "Screen an offer locally." })).toBeVisible();
});

test("theme toggle changes theme", async ({ page }) => {
  await page.goto("/");
  await page.locator("#theme-toggle").click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
});

test("heavy 3D and PDF libraries stay unloaded until requested", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("button", { name: "Activate interactive 3D" })).toBeVisible();
  await page.waitForTimeout(500);
  const initialResources = await page.evaluate(() => performance.getEntriesByType("resource").map(entry => entry.name));
  expect(initialResources.some(url => /\/assets\/three-[A-Za-z0-9_-]{8}\.js/.test(url))).toBe(false);
  expect(initialResources.some(url => /\/assets\/pdfjs-[^/]+\.js/.test(url))).toBe(false);
  expect(initialResources.some(url => /\/assets\/charts-[^/]+\.js/.test(url))).toBe(false);
});

test("interactive 3D scene loads only after activation", async ({ page }) => {
  const sceneRequests = [];
  page.on("request", request => {
    if (/\/assets\/three-[A-Za-z0-9_-]{8}\.js/.test(request.url())) sceneRequests.push(request.url());
  });
  await page.goto("/");
  await page.getByRole("button", { name: "Activate interactive 3D" }).click();
  await expect.poll(() => sceneRequests.length).toBeGreaterThan(0);
  await expect.poll(() => page.locator("#scene-fallback").evaluate(element =>
    element.hidden || element.textContent.includes("3D unavailable")
  )).toBe(true);
});

test("dashboard filters can update records", async ({ page }) => {
  await page.goto("/#dashboard");
  await page.getByRole("button", { name: "Flagged" }).click();
  await expect(page.locator("#record-table")).toContainText("Fictional Retail Group");
});

test("fraud report validates and creates local history", async ({ page }) => {
  await page.goto("/#reports");
  await page.locator("#report-form input[name='entity']").fill("Example Concern Entity");
  await page.locator("#report-form select[name='category']").selectOption({ label: "Suspicious communication" });
  await page.locator("#report-form textarea[name='description']").fill("This is a neutral fictional report description for browser demonstration.");
  await page.locator("#report-form button[type='submit']").click();
  await expect(page.locator("#report-list")).toContainText("Example Concern Entity");
});

test("page has no serious or critical automated accessibility violations", async ({ page }) => {
  await page.goto("/");
  const results = await new AxeBuilder({ page }).analyze();
  const violations = results.violations.filter(v => v.impact === "serious" || v.impact === "critical");
  expect(violations).toEqual([]);
});
