import { test, expect, type Page } from "@playwright/test";
import { fixtures, ids, login } from "./fixtures";
import type { Role } from "../../src/types/contracts";
import { websiteFixture } from "../fixtures/website";

async function expectPhoneControls(page: Page) {
  const fonts = await page
    .locator(
      'input:not([type="checkbox"]):not([type="radio"]):not([type="hidden"]), select, textarea',
    )
    .evaluateAll((controls) =>
      controls
        .filter((el) => el.getClientRects().length > 0)
        .map((el) => parseFloat(getComputedStyle(el).fontSize)),
    );
  expect(fonts.every((size) => size >= 16)).toBe(true);
}

async function openRoute(page: Page, path: string) {
  await page.evaluate((next) => {
    history.pushState(null, "", next);
    dispatchEvent(new PopStateEvent("popstate"));
  }, path);
  await expect(page.locator("main h1").first()).toBeVisible();
  await expect(page.locator("main .loading")).toHaveCount(0);
  await expect(page.locator("main .error-panel")).toHaveCount(0);
}

const common = [
  "dashboard",
  "profile",
  "wallet",
  "transfers",
  "funding",
  "transactions",
  `transactions/${ids.transaction}`,
  "commissions",
  "support",
  "notifications",
];
for (const [role, root, pages] of [
  [
    "SUPER_ADMIN",
    "admin",
    [
      ...common,
      "users",
      `users/${ids.user}`,
      "rules",
      "domains",
      "settings",
      "system",
      "api-switch",
      "website",
      "recharge-report",
      "bbps-report",
      "funding-report",
    ],
  ],
  ["DISTRIBUTOR", "distributor", [...common, "users", `users/${ids.user}`]],
  ["RETAILER", "retailer", [...common, "payments"]],
  [
    "DEVELOPER",
    "platform",
    [
      "dashboard",
      "profile",
      "tenants",
      `tenants/${ids.tenant}`,
      "plans",
      "subscriptions",
      "providers",
      "operators",
      "audit",
      "settings",
      "funding",
      "website",
    ],
  ],
] as const) {
  test(`${role} pages fit phone and landscape viewports`, async ({ page }) => {
    test.setTimeout(180000);
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await fixtures(page, role as Role);
    await page.route(`**/api/users/${ids.user}`, (route) =>
      route.fulfill({
        json: {
          id: ids.user,
          name: "Asha Sharma",
          email: "asha@example.com",
          role,
          tenantId: ids.tenant,
          status: "ACTIVE",
          phone: "9876543210",
        },
      }),
    );
    await page.setViewportSize({ width: 390, height: 844 });
    await login(page, role as Role);
    for (const path of pages) {
      await openRoute(page, `/${root}/${path}`);
      for (const viewport of [
        { width: 320, height: 568 },
        { width: 390, height: 844 },
        { width: 844, height: 390 },
      ]) {
        await page.setViewportSize(viewport);
        await expect.soft
          .poll(
            () =>
              page.evaluate(
                () => document.documentElement.scrollWidth - innerWidth,
              ),
            `${role}/${path} at ${viewport.width}px`,
          )
          .toBeLessThanOrEqual(1);
        await expectPhoneControls(page);
      }
    }
    expect(errors).toEqual([]);
  });
}

test("Public pages and forms fit phones, and the menu scrolls in landscape", async ({
  page,
}) => {
  test.setTimeout(90000);
  await fixtures(page);
  for (const path of [
    "/",
    "/aboutus",
    "/contactus",
    "/terms",
    "/privacy",
    "/register",
    "/login",
    "/forgot-password",
    "/reset-password",
  ]) {
    for (const viewport of [
      { width: 320, height: 568 },
      { width: 390, height: 844 },
      { width: 740, height: 360 },
    ]) {
      await page.setViewportSize(viewport);
      await page.goto(path);
      await expect(
        page.getByRole("heading", { level: 1 }).first(),
      ).toBeVisible();
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth - innerWidth,
        ),
        `${path} at ${viewport.width}px`,
      ).toBeLessThanOrEqual(1);
      await expectPhoneControls(page);
    }
  }
  await page.goto("/");
  await page
    .getByRole("button", { name: "Open navigation", exact: true })
    .click();
  const nav = page.getByRole("navigation", { name: "Main navigation" });
  const lastLink = nav.getByRole("link").last();
  await lastLink.scrollIntoViewIfNeeded();
  const box = await lastLink.boundingBox();
  expect(box!.y).toBeGreaterThanOrEqual(0);
  expect(box!.y + box!.height).toBeLessThanOrEqual(360);
  await lastLink.click();
  await expect(nav).not.toBeVisible();
});

test("Tenant menu stays within short phone screens and security dialogs remain usable", async ({
  page,
}) => {
  await fixtures(page, "SUPER_ADMIN");
  await page.setViewportSize({ width: 390, height: 360 });
  await login(page, "SUPER_ADMIN");
  const toggle = page.getByRole("button", { name: "Toggle navigation" });
  await toggle.click();
  const nav = page.getByRole("navigation", { name: "Workspace", exact: true });
  await nav
    .locator("summary")
    .filter({ hasText: /^Support & Security$/ })
    .click();
  const pin = nav.getByRole("button", { name: /^Login PIN/ });
  await pin.scrollIntoViewIfNeeded();
  const navBox = await nav.boundingBox();
  expect(navBox!.y + navBox!.height).toBeLessThanOrEqual(361);
  await expect(pin).toBeInViewport({ ratio: 1 });
  await pin.click();
  const dialog = page.getByRole("dialog", { name: "Login PIN", exact: true });
  await expect(dialog).toBeVisible();
  const close = page.getByRole("button", { name: "Close dialog" });
  expect((await close.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await close.click();
  await page.keyboard.press("Escape");
  await expect(toggle).toBeFocused();
  await expect(nav).toBeHidden();
  await page.setViewportSize({ width: 390, height: 844 });
  await login(page, "SUPER_ADMIN");
  await page.screenshot({
    path: "docs/screenshots/mobile-audit-tenant.png",
    fullPage: true,
  });
});

test("Retailer drawer handles rotation and payment review fits a phone", async ({
  page,
}) => {
  await fixtures(page, "RETAILER");
  await page.setViewportSize({ width: 390, height: 844 });
  await login(page, "RETAILER");
  await page
    .getByRole("button", { name: "Open navigation", exact: true })
    .click();
  await expect(
    page.getByRole("dialog", { name: "Workspace navigation" }),
  ).toBeVisible();
  expect(await page.evaluate(() => document.body.style.overflow)).toBe(
    "hidden",
  );
  await page.setViewportSize({ width: 844, height: 390 });
  await expect(
    page.getByRole("dialog", { name: "Workspace navigation" }),
  ).toHaveCount(0);
  expect(await page.evaluate(() => document.body.style.overflow)).not.toBe(
    "hidden",
  );
  await page.setViewportSize({ width: 320, height: 568 });
  await page
    .getByRole("button", { name: "Open navigation", exact: true })
    .click();
  await page
    .getByRole("link", { name: "Recharge & bills", exact: true })
    .click();
  await page.getByLabel("Operator", { exact: true }).selectOption(ids.operator);
  await page.getByLabel("Mobile / customer account").fill("9876549999");
  await page.getByLabel(/Recharge amount/).fill("123.45");
  await page.getByRole("button", { name: "Review recharge" }).click();
  const confirm = page.getByRole("button", { name: "Confirm & submit" });
  await confirm.scrollIntoViewIfNeeded();
  await expect(confirm).toBeInViewport({ ratio: 0.99 });
  await expect(confirm).toBeEnabled();
  await expectPhoneControls(page);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    320,
  );
  await page.screenshot({
    path: "docs/screenshots/mobile-audit-payment.png",
    fullPage: false,
  });
});

test("Tenant branding and long account details wrap on narrow phones", async ({
  page,
}) => {
  await fixtures(page, "SUPER_ADMIN");
  const website = websiteFixture(false);
  website.brand.name = "DayRechargeInternationalBusinessSolutionsForRetailers";
  await page.route("**/api/public/website", (route) =>
    route.fulfill({ json: website }),
  );
  await page.route("**/api/auth/me", (route) =>
    route.fulfill({
      json: {
        id: ids.user,
        tenantId: ids.tenant,
        role: "SUPER_ADMIN",
        status: "ACTIVE",
        name: website.brand.name,
        email: `${"longaccount".repeat(5)}@example.com`,
      },
    }),
  );
  await page.setViewportSize({ width: 320, height: 568 });
  await login(page, "SUPER_ADMIN");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    320,
  );
  await page.getByRole("link", { name: "My account", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "My account", exact: true }),
  ).toBeVisible();
  await expect(page.getByLabel("Full name", { exact: true })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    320,
  );
});
