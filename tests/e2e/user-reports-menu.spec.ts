import { test, expect } from "@playwright/test";
import { fixtures, login } from "./fixtures";

test("User Reports matches the reference and opens scoped reports on desktop and mobile", async ({
  page,
}) => {
  await fixtures(page, "SUPER_ADMIN");
  await page.setViewportSize({ width: 1920, height: 1080 });
  await login(page, "SUPER_ADMIN");
  const menu = page
    .locator(".ta-navigation summary")
    .filter({ hasText: /^User Reports$/ });
  const dropdown = page.locator(".ta-user-reports-dropdown");
  await menu.click();
  await expect(dropdown.locator("a, button")).toHaveText([
    "All Order Report",
    "Recharge Report",
    "BBPS Report",
    "Payout ReportNot available",
    "API LogsNot available",
    "User REST API LogsNot available",
    "Provider Callback LogsNot available",
    "Daybook Report",
    "User-wise Summary",
  ]);
  await page.screenshot({
    path: "docs/screenshots/user-reports-dropdown-desktop.png",
  });
  await dropdown
    .getByRole("link", { name: "All Order Report", exact: true })
    .click();
  await expect(
    page.getByRole("heading", { name: "Transactions", exact: true }),
  ).toBeVisible();
  for (const [label, reportType] of [
    ["Recharge Report", "RECHARGE"],
    ["BBPS Report", "BBPS"],
  ]) {
    await menu.click();
    const request = page.waitForRequest(
      (req) =>
        new URL(req.url()).pathname === "/api/recharges" &&
        new URL(req.url()).searchParams.get("reportType") === reportType,
    );
    await dropdown.getByRole("link", { name: label, exact: true }).click();
    await request;
    await expect(
      page.getByRole("heading", { name: label, exact: true }),
    ).toBeVisible();
    const filtered = page.waitForRequest(
      (req) =>
        new URL(req.url()).pathname === "/api/recharges" &&
        new URL(req.url()).searchParams.get("reportType") === reportType &&
        new URL(req.url()).searchParams.get("status") === "SUCCESS",
    );
    await page.getByLabel(/^Status/).selectOption("SUCCESS");
    await page
      .getByRole("button", { name: "Apply filters", exact: true })
      .click();
    await filtered;
  }
  for (const label of [
    "Payout Report",
    "API Logs",
    "User REST API Logs",
    "Provider Callback Logs",
  ]) {
    await menu.click();
    await dropdown
      .getByRole("button", { name: new RegExp(`^${label}`) })
      .click();
    await expect(
      page.getByRole("dialog", { name: label, exact: true }),
    ).toBeVisible();
    await page.getByRole("button", { name: "Close dialog" }).click();
  }
  await menu.click();
  await dropdown
    .getByRole("link", { name: "Daybook Report", exact: true })
    .click();
  await expect(
    page.getByRole("heading", { name: "Wallet & ledger", exact: true }),
  ).toBeVisible();
  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole("button", { name: "Toggle navigation" }).click();
  await menu.click();
  await dropdown
    .getByRole("link", { name: "User-wise Summary", exact: true })
    .scrollIntoViewIfNeeded();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await page.screenshot({
    path: "docs/screenshots/user-reports-dropdown-mobile.png",
  });
  await dropdown
    .getByRole("link", { name: "User-wise Summary", exact: true })
    .click();
  await expect(page).toHaveURL(/\/admin\/dashboard#user-wise-summary$/);
  await expect(
    page.getByRole("heading", { name: "User-wise sales", exact: true }),
  ).toBeVisible();
});
