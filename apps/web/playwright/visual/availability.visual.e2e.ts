import { expect } from "@playwright/test";

import { test } from "../lib/fixtures";
import { dynamicContentMasks, freezeTime, waitForStablePage } from "./visual-utils";

test.describe.configure({ mode: "parallel" });

test.describe("Availability visual regression", () => {
  test.beforeEach(async ({ page, users }) => {
    const user = await users.create({ name: "Visual Tester" });
    await freezeTime(page);
    await user.apiLogin();
    await page.goto("/availability");
    await page.waitForSelector('[data-testid="schedules"]');
    await waitForStablePage(page);
  });

  test.afterEach(async ({ users }) => {
    await users.deleteAll();
  });

  test("schedules list and weekly schedule editor", async ({ page }) => {
    await expect(page).toHaveScreenshot("availability-list.png", { mask: dynamicContentMasks(page) });

    await page.getByTestId("schedules").locator("a").first().click();
    await page.waitForURL(/\/availability\/\d+/);
    await page.getByTestId("Monday-switch").first().waitFor();
    await waitForStablePage(page);

    await expect(page).toHaveScreenshot("availability-schedule-editor.png", {
      mask: dynamicContentMasks(page),
    });
  });
});
