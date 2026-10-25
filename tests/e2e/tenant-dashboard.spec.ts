import { test, expect } from "@playwright/test";
import { fixtures, login } from "./fixtures";
import { adminOverviewFixture } from "../fixtures/admin-overview";

test("Tenant dashboard matches the reference sections and changes reporting periods", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await fixtures(page, "SUPER_ADMIN");
  await page.setViewportSize({ width: 1920, height: 1080 });
  await login(page, "SUPER_ADMIN");
  for (const title of [
    "Action needed",
    "Total sales",
    "Month sales",
    "Sales by role",
    "User-wise sales",
    "Service-wise sales",
    "Tenant users — all roles",
    "Recent transactions",
    "7-Day transaction trend",
    "October summary",
  ])
    await expect(
      page.getByRole("heading", { name: title, exact: false }),
    ).toBeVisible();
  await page.screenshot({
    path: "docs/screenshots/tenant-dashboard-desktop.png",
    fullPage: true,
  });
  const periodRequest = page.waitForRequest((request) =>
    request.url().includes("/admin-overview?days=7"),
  );
  await page.getByRole("button", { name: "7 days", exact: true }).click();
  await periodRequest;
  await expect(
    page.getByRole("button", { name: "7 days", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
  await expect(
    page.getByRole("heading", { name: "Last 7 days sales", exact: true }),
  ).toBeVisible();
  await page.getByRole("button", { name: "30 days", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Last 30 days sales", exact: true }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Today", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Today sales", exact: true }),
  ).toBeVisible();
  for (const width of [320, 390, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await page.screenshot({
    path: "docs/screenshots/tenant-dashboard-mobile.png",
    fullPage: true,
  });
  await page.getByRole("button", { name: "Toggle navigation" }).click();
  await page
    .locator(".ta-navigation summary")
    .filter({ hasText: "Company" })
    .click();
  await page.getByRole("link", { name: "Manage Company", exact: true }).click();
  await page.getByRole("link", { name: "Custom domains", exact: true }).click();
  await expect(page).toHaveURL(/\/admin\/domains$/);
  await page
    .getByRole("searchbox", { name: "Search tenant users" })
    .fill("Ravi");
  const searchRequest = page.waitForRequest(
    (request) =>
      new URL(request.url()).pathname === "/api/users" &&
      new URL(request.url()).searchParams.get("q") === "Ravi",
  );
  await page.getByRole("button", { name: "Search users", exact: true }).click();
  await searchRequest;
  await expect(page).toHaveURL(/\/admin\/users\?q=Ravi$/);
  expect(errors).toEqual([]);
});

test("Empty and unavailable tenant metrics are honest and errors can be retried", async ({
  page,
}) => {
  await fixtures(page, "SUPER_ADMIN");
  let fail = false;
  await page.route("**/api/reports/admin-overview?*", (route) => {
    if (fail)
      return route.fulfill({
        status: 500,
        json: { error: { code: "INTERNAL_ERROR" } },
      });
    const d = adminOverviewFixture();
    const empty = {
      all: { amountMinor: 0, count: 0 },
      period: { amountMinor: 0, count: 0 },
      previous: { amountMinor: 0, count: 0 },
      month: { amountMinor: 0, count: 0 },
    };
    return route.fulfill({
      json: {
        ...d,
        sales: empty,
        earnings: empty,
        collections: empty,
        users: [],
        recent: [],
        roleSales: [],
        sellers: [],
        serviceSales: [],
        actions: { pending: 0, funding: 0, complaints: 0 },
      },
    });
  });
  await login(page, "SUPER_ADMIN");
  await expect(
    page.getByText("No successful sales yet", { exact: true }),
  ).toBeVisible();
  await expect(
    page.getByText("House earnings are not tracked yet"),
  ).toHaveCount(2);
  await expect(page.getByText("No previous period activity")).toHaveCount(0);
  fail = true;
  await page.getByRole("button", { name: "7 days", exact: true }).click();
  await expect(page.locator(".error-panel")).toBeVisible();
  fail = false;
  await page.getByRole("button", { name: "Try again" }).click();
  await expect(
    page.getByText("No successful sales yet", { exact: true }),
  ).toBeVisible();
});
