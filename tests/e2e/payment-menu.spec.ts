import { test, expect } from "@playwright/test";
import { fixtures, login } from "./fixtures";

test("Payment dropdown matches fund management entries and opens the correct views", async ({
  page,
}) => {
  await fixtures(page, "SUPER_ADMIN");
  await page.setViewportSize({ width: 1920, height: 1080 });
  await login(page, "SUPER_ADMIN");
  const payment = page
    .locator(".ta-navigation summary")
    .filter({ hasText: /^Payment$/ });
  await payment.click();
  const dropdown = page.locator(".ta-payment-dropdown");
  await expect(
    dropdown.getByText("Fund Management", { exact: true }),
  ).toBeVisible();
  await expect(dropdown.locator("a, button")).toHaveText([
    "Fund Request",
    "Whitelist BankNot available",
    "Add Fund Report",
    "MD / D Downline Fund",
    "PG / UPI PaymentsNot available",
    "Wallet Ledger",
  ]);
  await page.screenshot({
    path: "docs/screenshots/payment-dropdown-desktop.png",
  });
  for (const name of ["Whitelist Bank", "PG / UPI Payments"]) {
    if (!(await dropdown.isVisible())) await payment.click();
    await dropdown
      .getByRole("button", { name: new RegExp(name.replaceAll("/", "\\/")) })
      .click();
    await expect(page.getByRole("dialog", { name, exact: true })).toBeVisible();
    await expect(page.getByRole("dialog")).toContainText(
      "requires backend support",
    );
    await page.getByRole("button", { name: "Close dialog" }).click();
  }
  for (const [label, heading, path] of [
    ["Fund Request", "Funding requests", "funding"],
    ["Add Fund Report", "Add Fund Report", "funding-report"],
    ["MD / D Downline Fund", "Wallet transfers", "transfers"],
    ["Wallet Ledger", "Wallet & ledger", "wallet"],
  ]) {
    await payment.click();
    await dropdown.getByRole("link", { name: label, exact: true }).click();
    await expect(page).toHaveURL(new RegExp(`/admin/${path}$`));
    await expect(
      page.getByRole("heading", { name: heading, exact: true }),
    ).toBeVisible();
    if (path === "funding-report") {
      await expect(
        page.getByRole("button", { name: "Submit funding request" }),
      ).toHaveCount(0);
      await expect(
        page.getByRole("cell", { name: "BANK-123456" }),
      ).toBeVisible();
    }
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole("button", { name: "Toggle navigation" }).click();
  await payment.click();
  await expect(
    dropdown.getByRole("link", { name: "Wallet Ledger", exact: true }),
  ).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await page.screenshot({
    path: "docs/screenshots/payment-dropdown-mobile.png",
  });
  await dropdown
    .getByRole("link", { name: "Add Fund Report", exact: true })
    .click();
  await expect(
    page.getByRole("heading", { name: "Add Fund Report", exact: true }),
  ).toBeVisible();
});
