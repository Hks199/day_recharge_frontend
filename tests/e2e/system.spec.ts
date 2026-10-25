import { test, expect } from "@playwright/test";
import { fixtures, login, ids } from "./fixtures";

test("System and API Switch menus open working tenant pages on desktop and mobile", async ({
  page,
}) => {
  await fixtures(page, "SUPER_ADMIN");
  await login(page, "SUPER_ADMIN");
  await page
    .locator(".ta-navigation summary")
    .filter({ hasText: /^System$/ })
    .click();
  await page.getByRole("link", { name: "Services", exact: true }).click();
  await page
    .getByRole("link", { name: "System overview", exact: true })
    .click();
  await expect(
    page.getByRole("heading", { name: "System", exact: true }),
  ).toBeVisible();
  await expect(page.getByText("2 of 5 services enabled")).toBeVisible();
  await page
    .locator(".ta-navigation summary")
    .filter({ hasText: "API Switch" })
    .click();
  await page.getByRole("link", { name: /^BBPS BillPay Switch/ }).click();
  await expect(
    page.getByRole("heading", { name: "API Switch", exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole("switch", { name: "Mobile recharge service" }),
  ).toBeChecked();
  await expect(
    page.getByRole("cell", { name: "Available", exact: true }),
  ).toBeVisible();
  for (const width of [320, 390, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole("button", { name: "Toggle navigation" }).click();
  await page
    .locator(".ta-navigation summary")
    .filter({ hasText: /^System$/ })
    .click();
  await page.getByRole("link", { name: "Services", exact: true }).click();
  await expect(page).toHaveURL(/\/admin\/api-switch$/);
  await page.getByRole("button", { name: "Toggle navigation" }).click();
  await page
    .locator(".ta-navigation summary")
    .filter({ hasText: "API Switch" })
    .click();
  await page.getByRole("link", { name: /^Provider Wise Switch/ }).click();
  await expect(page).toHaveURL(/\/admin\/api-switch#operator-routes$/);
  await expect(
    page.getByRole("heading", { name: "Operator routes", exact: true }),
  ).toBeVisible();
});

test("API switches persist to tenant settings and failed saves keep the draft", async ({
  page,
}) => {
  await fixtures(page, "SUPER_ADMIN");
  let enabled = ["MOBILE", "DTH"];
  let rejectSave = false;
  const patches: unknown[] = [];
  await page.route("**/api/tenant/api-switch", (route) =>
    route.fulfill({
      json: {
        enabledServices: enabled,
        platformServices: ["MOBILE", "DTH", "BBPS"],
        operators: [
          {
            _id: ids.operator,
            name: "Mock Mobile",
            code: "MOB",
            serviceType: "MOBILE",
            enabled: true,
            provider: {
              _id: ids.other,
              name: "Development provider",
              code: "MOCK",
              enabled: true,
              implemented: true,
            },
          },
        ],
      },
    }),
  );
  await page.route("**/api/tenant/settings", (route) => {
    if (route.request().method() !== "PATCH") return route.fallback();
    patches.push(route.request().postDataJSON());
    if (rejectSave)
      return route.fulfill({
        status: 503,
        json: { error: { code: "SERVICE_UNAVAILABLE" } },
      });
    enabled = route.request().postDataJSON().enabledServices;
    return route.fulfill({ json: { enabledServices: enabled } });
  });
  await login(page, "SUPER_ADMIN");
  await page
    .locator(".ta-navigation summary")
    .filter({ hasText: "API Switch" })
    .click();
  await page.getByRole("link", { name: /^BBPS BillPay Switch/ }).click();
  const mobile = page.getByRole("switch", { name: "Mobile recharge service" });
  await mobile.uncheck();
  await page.getByRole("button", { name: "Save service switches" }).click();
  await expect(
    page.getByText("Service switches saved for your tenant."),
  ).toBeVisible();
  expect(patches[0]).toEqual({ enabledServices: ["DTH"] });
  await expect(
    page.getByRole("cell", { name: "Tenant disabled", exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole("switch", { name: "Electricity service" }),
  ).toBeDisabled();
  rejectSave = true;
  await mobile.check();
  await page.getByRole("button", { name: "Save service switches" }).click();
  await expect(page.locator(".error-panel")).toBeVisible();
  await expect(mobile).toBeChecked();
  expect(enabled).toEqual(["DTH"]);
  await page.getByRole("button", { name: "Discard changes" }).click();
  await expect(mobile).not.toBeChecked();
});
