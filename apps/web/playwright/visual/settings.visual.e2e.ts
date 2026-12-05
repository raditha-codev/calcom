import { expect } from "@playwright/test";

import { test } from "../lib/fixtures";
import { dynamicContentMasks, freezeTime, waitForStablePage } from "./visual-utils";

test.describe.configure({ mode: "parallel" });

test.describe("Settings visual regression", () => {
  test.beforeEach(async ({ page, users }) => {
    const user = await users.create({ name: "Visual Tester" });
    await freezeTime(page);
    await user.apiLogin();
  });

  test.afterEach(async ({ users }) => {
    await users.deleteAll();
  });

  test("my account profile", async ({ page }) => {
    await page.goto("/settings/my-account/profile");
    await page.locator('input[name="username"]').waitFor();
    await waitForStablePage(page);

    // Username and email are generated per run.
    const masks = dynamicContentMasks(page, [
      page.locator('input[name="username"]'),
      page.locator('[data-testid^="profile-form-email-"]'),
    ]);
    await expect(page).toHaveScreenshot("settings-profile.png", { mask: masks });
  });

  test("my account general", async ({ page }) => {
    await page.goto("/settings/my-account/general");
    await page.locator("form").first().waitFor();
    await waitForStablePage(page);

    await expect(page).toHaveScreenshot("settings-general.png", { mask: dynamicContentMasks(page) });
  });
});
