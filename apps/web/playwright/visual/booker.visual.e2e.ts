import { expect } from "@playwright/test";

import { test } from "../lib/fixtures";
import { dynamicContentMasks, freezeTime, waitForStablePage } from "./visual-utils";

test.describe.configure({ mode: "parallel" });

test.describe("Booker visual regression", () => {
  test.afterEach(async ({ users }) => {
    await users.deleteAll();
  });

  test("date picker and time slot selection", async ({ page, users }) => {
    const user = await users.create({
      name: "Visual Tester",
      overrideDefaultEventTypes: true,
      eventTypes: [{ title: "30 min", slug: "30-min", length: 30 }],
    });
    await freezeTime(page);

    await page.goto(`/${user.username}/30-min`);
    await page.locator('[data-testid="day"][data-disabled="false"]').first().waitFor();
    await waitForStablePage(page);

    const masks = dynamicContentMasks(page);
    await expect(page).toHaveScreenshot("booker-date-picker.png", { mask: masks, maxDiffPixelRatio: 0.02 });

    // The first available day is preselected, so pick the next one to change the time-slot panel.
    await page.locator('[data-testid="day"][data-disabled="false"]').nth(1).click();
    await page.waitForURL(/[?&]date=2030-07-16/);
    await page.locator('[data-testid="time"]').first().waitFor();
    await waitForStablePage(page);

    await expect(page).toHaveScreenshot("booker-time-slots.png", { mask: masks, maxDiffPixelRatio: 0.02 });
  });
});
